# backend/app/providers/nvidia_provider.py
import os
import json
import httpx
import logging
from typing import AsyncGenerator, Optional
from app.providers.base_provider import BaseLLMProvider

logger = logging.getLogger("neurahire.nvidia")

class NvidiaProvider(BaseLLMProvider):
    def __init__(self, api_key: Optional[str] = None, default_model: str = "stepfun-ai/step-3.7-flash"):
        self.api_key = api_key or os.getenv("NVIDIA_API_KEY")
        self.default_model = default_model
        self.endpoint = "https://integrate.api.nvidia.com/v1/chat/completions"

    def _get_headers(self) -> dict:
        if not self.api_key:
            raise RuntimeError("NvidiaProvider requires a valid NVIDIA_API_KEY.")
        return {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

    async def generate(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> str:
        headers = self._get_headers()
        messages = []
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": model or self.default_model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": 4096
        }

        logger.info(f"==================================================")
        logger.info(f"EXTREME DEBUG LOGGING: NVIDIA GENERATE START")
        logger.info(f"Model: {model or self.default_model}")
        logger.info(f"Endpoint: {self.endpoint}")
        logger.info(f"Headers configured correctly: {'Authorization' in headers}")
        logger.info(f"==================================================")

        async with httpx.AsyncClient(timeout=120.0) as client:
            try:
                response = await client.post(self.endpoint, headers=headers, json=payload)
                logger.info(f"NVIDIA GENERATE HTTP STATUS: {response.status_code}")
                if response.status_code != 200:
                    logger.error(f"NVIDIA API ERROR RESPONSE: {response.text}")
                    raise RuntimeError(f"NVIDIA API error: HTTP {response.status_code} - {response.text}")
                
                data = response.json()
                try:
                    msg = data["choices"][0]["message"]
                    result = msg.get("content") or ""
                    # NEVER fall back to reasoning_content: that's the model's
                    # private chain-of-thought, not the answer. If the model
                    # burned its budget thinking and produced no content, fail
                    # so the gateway can retry/fail over honestly.
                    if not result.strip():
                        logger.error("NVIDIA returned no content (reasoning-only response)")
                        raise RuntimeError("NVIDIA model returned no final content (reasoning-only response)")
                    logger.info("NVIDIA GENERATE SUCCESS")
                    return result
                except (KeyError, IndexError) as e:
                    logger.error(f"Unexpected response format from Nvidia: {data}")
                    raise RuntimeError(f"Unexpected response format from Nvidia: {data}") from e
            except Exception as e:
                logger.error(f"NVIDIA EXCEPTION TRACE (generate): {str(e)}", exc_info=True)
                raise

    async def generate_stream(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        headers = self._get_headers()
        messages = []
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": model or self.default_model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": 4096,
            "stream": True
        }

        logger.info(f"==================================================")
        logger.info(f"EXTREME DEBUG LOGGING: NVIDIA STREAM START")
        logger.info(f"Model: {model or self.default_model}")
        logger.info(f"Endpoint: {self.endpoint}")
        logger.info(f"Headers configured correctly: {'Authorization' in headers}")
        logger.info(f"==================================================")

        async with httpx.AsyncClient(timeout=120.0) as client:
            try:
                async with client.stream("POST", self.endpoint, headers=headers, json=payload) as response:
                    logger.info(f"NVIDIA STREAM HTTP STATUS: {response.status_code}")
                    if response.status_code != 200:
                        body = await response.aread()
                        logger.error(f"NVIDIA API ERROR RESPONSE: {body.decode()}")
                        raise RuntimeError(f"NVIDIA streaming error: HTTP {response.status_code} - {body.decode()}")

                    chunk_count = 0
                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        if line.startswith("data:"):
                            data_str = line[5:].strip()
                            if data_str == "[DONE]":
                                logger.info(f"NVIDIA STREAM [DONE] RECEIVED. Total chunks: {chunk_count}")
                                break
                            try:
                                data = json.loads(data_str)
                                if "error" in data:
                                    logger.error(f"NVIDIA SSE ERROR RECEIVED: {data['error']}")
                                    raise RuntimeError(f"NVIDIA SSE Error: {data['error']}")
                                
                                choices = data.get("choices", [])
                                if not choices:
                                    continue
                                    
                                delta = choices[0].get("delta", {})
                                # Reasoning models stream their chain-of-thought
                                # in reasoning_content BEFORE the real answer.
                                # Those deltas must never be surfaced as content.
                                if delta.get("reasoning_content"):
                                    continue
                                content = delta.get("content")
                                if content:
                                    chunk_count += 1
                                    yield content
                            except Exception as parse_err:
                                if isinstance(parse_err, RuntimeError):
                                    raise
                                logger.warning(f"Failed to parse SSE line from Nvidia: {data_str} | Error: {parse_err}")
                                continue
            except Exception as e:
                logger.error(f"NVIDIA EXCEPTION TRACE: {str(e)}", exc_info=True)
                raise
