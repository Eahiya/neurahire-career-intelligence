# backend/app/providers/openrouter_provider.py
import os
import json
import httpx
import logging
from typing import AsyncGenerator, Optional
from app.providers.base_provider import BaseLLMProvider

logger = logging.getLogger("neurahire.openrouter")

class OpenRouterProvider(BaseLLMProvider):
    def __init__(self, api_key: Optional[str] = None, default_model: str = "google/gemini-2.5-flash"):
        self.api_key = api_key or os.getenv("OPENROUTER_API_KEY")
        self.default_model = default_model
        self.endpoint = "https://openrouter.ai/api/v1/chat/completions"

    def _get_headers(self) -> dict:
        if not self.api_key:
            raise RuntimeError("OpenRouterProvider requires a valid OPENROUTER_API_KEY.")
        return {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "https://neurahire.ai",
            "X-Title": "NeuraHire",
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
            "temperature": temperature
        }

        logger.info(f"==================================================")
        logger.info(f"EXTREME DEBUG LOGGING: OPENROUTER GENERATE START")
        logger.info(f"Model: {model or self.default_model}")
        logger.info(f"Endpoint: {self.endpoint}")
        logger.info(f"Headers configured correctly: {'Authorization' in headers}")
        logger.info(f"==================================================")

        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(self.endpoint, headers=headers, json=payload)
                logger.info(f"OPENROUTER GENERATE HTTP STATUS: {response.status_code}")
                if response.status_code != 200:
                    logger.error(f"OPENROUTER API ERROR RESPONSE: {response.text}")
                    raise RuntimeError(f"OpenRouter API error: HTTP {response.status_code} - {response.text}")
                
                data = response.json()
                try:
                    result = data["choices"][0]["message"]["content"]
                    logger.info("OPENROUTER GENERATE SUCCESS")
                    return result
                except (KeyError, IndexError) as e:
                    logger.error(f"Unexpected response format from OpenRouter: {data}")
                    raise RuntimeError(f"Unexpected response format from OpenRouter: {data}") from e
            except Exception as e:
                logger.error(f"OPENROUTER EXCEPTION TRACE (generate): {str(e)}", exc_info=True)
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
            "stream": True
        }

        logger.info(f"==================================================")
        logger.info(f"EXTREME DEBUG LOGGING: OPENROUTER STREAM START")
        logger.info(f"Model: {model or self.default_model}")
        logger.info(f"Endpoint: {self.endpoint}")
        logger.info(f"Headers configured correctly: {'Authorization' in headers}")
        logger.info(f"==================================================")

        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                async with client.stream("POST", self.endpoint, headers=headers, json=payload) as response:
                    logger.info(f"OPENROUTER STREAM HTTP STATUS: {response.status_code}")
                    if response.status_code != 200:
                        body = await response.aread()
                        logger.error(f"OPENROUTER API ERROR RESPONSE: {body.decode()}")
                        raise RuntimeError(f"OpenRouter streaming error: HTTP {response.status_code} - {body.decode()}")

                    chunk_count = 0
                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        if line.startswith("data:"):
                            data_str = line[5:].strip()
                            if data_str == "[DONE]":
                                logger.info(f"OPENROUTER STREAM [DONE] RECEIVED. Total chunks: {chunk_count}")
                                break
                            try:
                                data = json.loads(data_str)
                                if "error" in data:
                                    logger.error(f"OPENROUTER SSE ERROR RECEIVED: {data['error']}")
                                    raise RuntimeError(f"OpenRouter SSE Error: {data['error']}")
                                
                                choices = data.get("choices", [])
                                if not choices:
                                    continue
                                    
                                delta = choices[0].get("delta", {})
                                
                                # Some reasoning models send thoughts in the 'reasoning' field
                                # which shouldn't be yielded as normal content to the frontend
                                if "reasoning" in delta and delta["reasoning"]:
                                    continue
                                
                                if "content" in delta and delta["content"]:
                                    chunk_count += 1
                                    yield delta["content"]
                            except Exception as parse_err:
                                if isinstance(parse_err, RuntimeError):
                                    raise
                                logger.warning(f"Failed to parse SSE line from OpenRouter: {data_str} | Error: {parse_err}")
                                continue
            except Exception as e:
                logger.error(f"OPENROUTER EXCEPTION TRACE: {str(e)}", exc_info=True)
                raise
