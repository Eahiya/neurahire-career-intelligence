# backend/app/providers/gemini_provider.py
import os
import logging
import google.generativeai as genai

logger = logging.getLogger("neurahire.gemini")
from typing import AsyncGenerator, Optional
from app.providers.base_provider import BaseLLMProvider

class GeminiProvider(BaseLLMProvider):
    def __init__(self, api_key: Optional[str] = None, default_model: str = "gemini-3.5-flash-lite"):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")
        self.default_model = default_model
        self._initialized = False
        
        if self.api_key:
            try:
                genai.configure(api_key=self.api_key)
                self._initialized = True
            except Exception as e:
                print(f"❌ GeminiProvider configuration failed: {e}")

    def _get_model(self, model_name: Optional[str] = None, system_instruction: Optional[str] = None):
        if not self._initialized:
            raise RuntimeError("GeminiProvider is not initialized due to missing or invalid API Key.")
        name = model_name or self.default_model
        return genai.GenerativeModel(
            model_name=name,
            system_instruction=system_instruction
        )

    async def generate(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> str:
        try:
            target_model = self._get_model(model, system_instruction)
            # Run blocking call in asyncio thread pool
            import asyncio
            response = await asyncio.to_thread(
                target_model.generate_content,
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=temperature
                )
            )
            return (response.text or "").strip()
        except Exception as e:
            logger.warning(f"GeminiProvider generate failed: {e}")
            raise

    async def generate_stream(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        try:
            target_model = self._get_model(model, system_instruction)
            
            # Using generate_content_async streaming response directly
            response = await target_model.generate_content_async(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=temperature
                ),
                stream=True
            )
            
            async for chunk in response:
                text_part = ""
                if hasattr(chunk, "text") and chunk.text:
                    text_part = chunk.text
                elif hasattr(chunk, "parts"):
                    for part in chunk.parts:
                        if hasattr(part, "text") and part.text:
                            text_part += part.text
                if text_part:
                    yield text_part
        except Exception as e:
            print(f"❌ GeminiProvider generate_stream failed: {e}")
            raise
base_provider_loaded = True
