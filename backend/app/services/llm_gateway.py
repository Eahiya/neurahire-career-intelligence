# backend/app/services/llm_gateway.py
import time
from datetime import datetime, timezone
import json
import uuid
import logging
import asyncio
from collections import OrderedDict
from typing import AsyncGenerator, Optional, List
from app.config import settings
from app.providers.base_provider import BaseLLMProvider
from app.providers.gemini_provider import GeminiProvider
from app.providers.openrouter_provider import OpenRouterProvider
from app.providers.mock_provider import MockProvider
from app.providers.nvidia_provider import NvidiaProvider
from app.utils.prompt_sanitizer import sanitize_input
from app.services.ai_quota import ai_quota

logger = logging.getLogger("neurahire.llm_gateway")

# Circuit Breaker Configuration
MAX_FAILURES = 5
FAILURE_WINDOW_SECONDS = 60

def classify_llm_error(error) -> str:
    """A short, safe category for an provider error: never the raw message,
    which can echo request details."""
    text = str(error or "").lower()
    if "429" in text or "quota" in text or "rate limit" in text or "resource_exhausted" in text:
        return "quota_exceeded"
    if "404" in text or "no longer available" in text or "not found" in text:
        return "model_unavailable"
    # Checked before auth: Gemini refuses a project with no free tier with a
    # 403, and the key is fine. OpenRouter answers 402 when credits run out.
    if ("402" in text or "billing" in text or "free tier" in text
            or "payment required" in text or "credits" in text):
        return "billing_required"
    if "401" in text or "403" in text or "api key" in text or "api_key" in text or "permission" in text:
        return "auth_failed"
    if "timeout" in text or "timed out" in text:
        return "timeout"
    if "empty" in text:
        return "empty_reply"
    return "error"


class CircuitBreaker:
    def __init__(self):
        self.failures = {}
        self.is_open = {}
        self.open_until = {}
        # For /health/ai: when each provider last answered or failed, and why.
        self.last_success = {}
        self.last_failure = {}
        self.last_error = {}

    def record_failure(self, provider_name: str, error=None):
        now = time.time()
        self.last_failure[provider_name] = now
        self.last_error[provider_name] = classify_llm_error(error)
        if provider_name not in self.failures:
            self.failures[provider_name] = []
        self.failures[provider_name].append(now)
        # Clean up old failures
        self.failures[provider_name] = [f for f in self.failures[provider_name] if now - f <= FAILURE_WINDOW_SECONDS]
        
        if len(self.failures[provider_name]) >= MAX_FAILURES:
            self.is_open[provider_name] = True
            self.open_until[provider_name] = now + FAILURE_WINDOW_SECONDS
            logger.warning(f"CIRCUIT BREAKER OPENED for {provider_name} for {FAILURE_WINDOW_SECONDS} seconds.")
            
    def record_success(self, provider_name: str):
        self.last_success[provider_name] = time.time()
        if self.is_open.get(provider_name) and time.time() > self.open_until.get(provider_name, 0):
            logger.info(f"CIRCUIT BREAKER CLOSED for {provider_name}. Resuming traffic.")
            self.is_open[provider_name] = False
            self.failures[provider_name].clear()
            
    def can_execute(self, provider_name: str) -> bool:
        if self.is_open.get(provider_name):
            if time.time() > self.open_until.get(provider_name, 0):
                self.is_open[provider_name] = False
                self.failures[provider_name].clear()
                return True
            return False
        return True

class AsyncLRUCache:
    def __init__(self, capacity=100):
        self.capacity = capacity
        self.cache = OrderedDict()
        
    def get(self, key):
        if key not in self.cache:
            return None
        self.cache.move_to_end(key)
        return self.cache[key]
        
    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)

class LLMUnavailableError(RuntimeError):
    """No real LLM provider answered. The message is safe to show to users."""

    def __init__(self, message: str = "AI is temporarily unavailable. Please try again in a moment."):
        super().__init__(message)


class AIQuotaExceededError(LLMUnavailableError):
    """This caller has used today's share of AI calls. Subclasses
    LLMUnavailableError so every existing fallback path still applies."""

    def __init__(self):
        super().__init__("You've reached today's AI limit. It resets at midnight Pacific time.")


class LLMGateway:
    def __init__(self):
        self.circuit_breaker = CircuitBreaker()
        self.providers: List[BaseLLMProvider] = []
        self.lru_cache = AsyncLRUCache(capacity=200)
        
        # Primary Provider
        provider_name = getattr(settings, "LLM_PROVIDER", "openrouter").lower()
        self.provider_name = provider_name
        
        if provider_name == "openrouter":
            self.providers.append(OpenRouterProvider(api_key=settings.OPENROUTER_API_KEY, default_model=settings.OPENROUTER_MODEL))
            self.providers.append(GeminiProvider(api_key=settings.GEMINI_API_KEY, default_model=settings.GEMINI_MODEL))
        elif provider_name == "gemini":
            self.providers.append(GeminiProvider(api_key=settings.GEMINI_API_KEY, default_model=settings.GEMINI_MODEL))
            self.providers.append(OpenRouterProvider(api_key=settings.OPENROUTER_API_KEY, default_model=settings.OPENROUTER_MODEL))
        elif provider_name == "mock":
            # Explicit offline mode for local development and demos: the canned
            # replies are the chosen provider, not a silent substitute.
            self.providers.append(MockProvider())
        elif provider_name == "nvidia":
            self.providers.append(NvidiaProvider(api_key=settings.NVIDIA_API_KEY, default_model=settings.NVIDIA_MODEL))
            self.providers.append(OpenRouterProvider(api_key=settings.OPENROUTER_API_KEY, default_model=settings.OPENROUTER_MODEL))
            self.providers.append(GeminiProvider(api_key=settings.GEMINI_API_KEY, default_model=settings.GEMINI_MODEL))
            
            
        # Fallback Local Provider always appended last
        self.mock_provider = MockProvider()

    def status(self) -> dict:
        """What /health/ai reports. Reads recorded outcomes only; it never calls
        a model, so checking it costs no quota. No keys, no raw errors."""
        def iso(ts):
            return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat() if ts else None

        cb = self.circuit_breaker
        providers = []
        for p in self.providers:
            name = p.__class__.__name__
            ok, bad = cb.last_success.get(name), cb.last_failure.get(name)
            if isinstance(p, MockProvider):
                state = "mock"
            elif not getattr(p, "api_key", None):
                state = "not_configured"
            elif ok is None and bad is None:
                state = "unknown"
            elif bad is not None and (ok is None or bad > ok):
                state = "failing"
            else:
                state = "ok"
            providers.append({
                "name": name,
                "model": getattr(p, "default_model", None),
                "state": state,
                "last_success": iso(ok),
                "last_failure": iso(bad),
                "last_error": cb.last_error.get(name) if state == "failing" else None,
                "circuit_open": bool(cb.is_open.get(name)),
            })
        states = {p["state"] for p in providers}
        if "ok" in states:
            overall = "ok"
        elif "mock" in states:
            overall = "mock"
        elif "failing" in states:
            overall = "failing"
        elif "unknown" in states:
            overall = "unknown"
        else:
            overall = "not_configured"
        return {
            "status": overall,
            "provider": self.provider_name,
            "providers": providers,
            "daily_limits": {
                "per_user": settings.AI_DAILY_LIMIT_PER_USER,
                "per_guest": settings.AI_DAILY_LIMIT_PER_GUEST,
                "resets": "midnight America/Los_Angeles",
            },
        }

    def _inject_metadata(self, response_text: str, provider_name: str, request_id: str, degraded: bool) -> str:
        """Attempts to inject response metadata if the output is JSON."""
        try:
            # Strip markdown code blocks if any
            clean_text = response_text.strip()
            if clean_text.startswith("```json"):
                clean_text = clean_text[7:]
            if clean_text.startswith("```"):
                clean_text = clean_text[3:]
            if clean_text.endswith("```"):
                clean_text = clean_text[:-3]
            clean_text = clean_text.strip()
            
            data = json.loads(clean_text)
            if isinstance(data, dict):
                data["_metadata"] = {
                    "provider": provider_name,
                    "degraded_mode": degraded,
                    "request_id": request_id
                }
                return json.dumps(data)
        except Exception:
            pass # Not valid JSON or parsing failed, return as is
        return response_text

    def _quota_allows(self, request_id: str, allow_mock: bool) -> bool:
        if ai_quota.consume():
            return True
        logger.warning(
            f"LLM REQ [{request_id}] - Daily AI limit reached for this caller"
            + ("; using offline replies." if allow_mock else ".")
        )
        return False

    async def generate(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None,
        use_cache: bool = False,
        allow_mock: bool = False,
    ) -> str:
        """Centralized synchronous text generation routing with fallback and sanitization.

        When every provider fails this raises LLMUnavailableError, so callers
        show an honest "unavailable" state or run their own fallback. Only
        callers whose canned MockProvider reply is acceptable to show (the
        interview chat, which labels it as offline) pass ``allow_mock=True``.
        """
        request_id = str(uuid.uuid4())
        prompt = sanitize_input(prompt)
        system_instruction = sanitize_input(system_instruction) if system_instruction else None
        
        cache_key = None
        if use_cache:
            # We don't cache requests longer than 2000 chars to save memory
            if len(prompt) < 2000:
                cache_key = f"{model}:{temperature}:{prompt}:{system_instruction}"
                cached = self.lru_cache.get(cache_key)
                if cached:
                    logger.info(f"LLM CACHE HIT [{request_id}] - Returning memoized response.")
                    return cached
        
        if not self._quota_allows(request_id, allow_mock):
            if not allow_mock:
                raise AIQuotaExceededError()
            result = await self.mock_provider.generate(prompt, system_instruction, temperature, model)
            return self._inject_metadata(result, "fallback-local", request_id, degraded=True)

        prompt_size = len(prompt) + (len(system_instruction) if system_instruction else 0)
        start_time = time.time()
        
        logger.info(f"LLM REQ [{request_id}] - Initiated. Prompt Size: {prompt_size} chars.")

        provider_succeeded = False
        for idx, provider in enumerate(self.providers):
            provider_name = provider.__class__.__name__
            if not self.circuit_breaker.can_execute(provider_name):
                logger.warning(f"LLM REQ [{request_id}] - Skipping {provider_name}, circuit breaker is open.")
                continue

            active_model = model or getattr(provider, "default_model", "unknown-model")
            
            try:
                logger.info(f"LLM REQ [{request_id}] - Trying {provider_name} ({active_model})...")
                result = await provider.generate(
                    prompt=prompt,
                    system_instruction=system_instruction,
                    temperature=temperature,
                    model=model
                )
                latency = time.time() - start_time
                self.circuit_breaker.record_success(provider_name)
                logger.info(f"LLM SUCCESS [{request_id}] - Provider: {provider_name}, Latency: {latency:.3f}s")
                
                final_response = self._inject_metadata(result, provider_name, request_id, degraded=False)
                if use_cache and cache_key:
                    self.lru_cache.put(cache_key, final_response)
                provider_succeeded = True
                return final_response
                
            except Exception as e:
                logger.warning(f"LLM ERROR [{request_id}] - Provider {provider_name} failed: {e}")
                self.circuit_breaker.record_failure(provider_name, e)
                
        if not provider_succeeded:
            logger.warning(f"LLM REQ [{request_id}] - All external providers failed or circuit breakers open.")
            if not allow_mock:
                raise LLMUnavailableError()

        # Local Fallback
        latency = time.time() - start_time
        logger.warning(f"LLM FALLBACK [{request_id}] - Using MockProvider. Latency so far: {latency:.3f}s")
        try:
            result = await self.mock_provider.generate(prompt, system_instruction, temperature, model)
            return self._inject_metadata(result, "fallback-local", request_id, degraded=True)
        except Exception as mock_err:
            logger.critical(f"LLM CRITICAL [{request_id}] - MockProvider fallback failed: {mock_err}")
            raise

    async def generate_stream(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None,
        allow_mock: bool = False,
    ) -> AsyncGenerator[str, None]:
        """Centralized streaming text generation routing with fallback protection.
        Like ``generate``, raises LLMUnavailableError when no provider answers
        unless ``allow_mock`` is set."""
        request_id = str(uuid.uuid4())
        prompt = sanitize_input(prompt)
        system_instruction = sanitize_input(system_instruction) if system_instruction else None
        
        logger.info(f"LLM STREAM REQ [{request_id}] - Initiated.")

        quota_ok = self._quota_allows(request_id, allow_mock)
        if not quota_ok and not allow_mock:
            raise AIQuotaExceededError()

        provider_succeeded = False
        for idx, provider in enumerate(self.providers if quota_ok else []):
            provider_name = provider.__class__.__name__
            if not self.circuit_breaker.can_execute(provider_name):
                logger.warning(f"LLM STREAM REQ [{request_id}] - Skipping {provider_name}, circuit breaker is open.")
                continue
                
            try:
                logger.info(f"LLM STREAM REQ [{request_id}] - Trying {provider_name}...")
                
                async def consume_stream():
                    async for chunk in provider.generate_stream(
                        prompt=prompt,
                        system_instruction=system_instruction,
                        temperature=temperature,
                        model=model
                    ):
                        yield chunk
                
                async def filter_stream(gen):
                    buffer = ""
                    in_think = False
                    async for chunk in gen:
                        buffer += chunk
                        while True:
                            if not in_think:
                                if "<think>" in buffer:
                                    pre, post = buffer.split("<think>", 1)
                                    if pre:
                                        yield pre
                                    buffer = post
                                    in_think = True
                                else:
                                    if len(buffer) > 7:
                                        yield buffer[:-7]
                                        buffer = buffer[-7:]
                                    break
                            else:
                                if "</think>" in buffer:
                                    _, post = buffer.split("</think>", 1)
                                    buffer = post
                                    in_think = False
                                else:
                                    if len(buffer) > 8:
                                        buffer = buffer[-8:]
                                    break
                    if not in_think and buffer:
                        if buffer != "<think>":
                            yield buffer

                # Ensure stream starts successfully
                stream_gen = filter_stream(consume_stream())
                try:
                    first_chunk = await stream_gen.__anext__()
                except StopAsyncIteration:
                    logger.warning(f"LLM STREAM ERROR [{request_id}] - Provider {provider_name} returned empty stream.")
                    self.circuit_breaker.record_failure(provider_name, "empty stream")
                    continue # Try next provider
                    
                self.circuit_breaker.record_success(provider_name)
                
                try:
                    yield first_chunk
                    async for chunk in stream_gen:
                        yield chunk
                    logger.info(f"LLM STREAM SUCCESS [{request_id}] - Provider: {provider_name}")
                    provider_succeeded = True
                except asyncio.CancelledError:
                    logger.warning(f"LLM STREAM CANCELLED [{request_id}] - Client disconnected prematurely. Flushing chunks.")
                    raise
                return
            except Exception as e:
                logger.warning(f"LLM STREAM ERROR [{request_id}] - Provider {provider_name} failed: {e}")
                self.circuit_breaker.record_failure(provider_name, e)
                
        if not provider_succeeded:
            logger.warning(f"LLM STREAM REQ [{request_id}] - All external providers failed or circuit breakers open.")
            if not allow_mock:
                raise LLMUnavailableError()

        # Local Fallback
        logger.warning(f"LLM STREAM FALLBACK [{request_id}] - Using MockProvider.")
        try:
            async for chunk in self.mock_provider.generate_stream(prompt, system_instruction, temperature, model):
                yield chunk
        except Exception as mock_err:
            logger.critical(f"LLM STREAM CRITICAL [{request_id}] - MockProvider fallback failed: {mock_err}")
            raise

# Global gateway instance
llm_gateway = LLMGateway()
