import os
import httpx
import logging
from typing import AsyncGenerator

from app.services.voice.base_provider import BaseVoiceProvider
from app.services.voice.persona_registry import get_persona_config
from app.services.voice.ssml_orchestrator import SSMLOrchestrator
from app.services.voice.exceptions import VoiceAuthenticationError, VoiceSynthesisError, VoiceProviderNotConfiguredError

logger = logging.getLogger(__name__)

class OpenRouterVoiceProvider(BaseVoiceProvider):
    """
    Production-grade Voice Provider using OpenRouter's HTTP API.
    Connects to Microsoft MAI-Voice-2 for realistic recruiter TTS.
    """
    
    def __init__(self):
        self.api_key = os.environ.get("OPENROUTER_API_KEY")
        if not self.api_key:
            raise VoiceAuthenticationError("OPENROUTER_API_KEY missing in environment.")
            
        self.url = "https://openrouter.ai/api/v1/audio/speech"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "NeuraHire",
            "Content-Type": "application/json"
        }

    async def synthesize_stream(self, text: str, persona_id: str) -> AsyncGenerator[bytes, None]:
        persona = get_persona_config(persona_id)
        voice_name = persona["voice"]
        
        # We don't use SSML for the OpenRouter audio/speech endpoint, we send raw text 
        # because the API spec mirrors OpenAI's structure.
        clean_msg = SSMLOrchestrator._clean_text(text)
        
        data = {
            "model": "microsoft/mai-voice-2",
            "input": clean_msg,
            "voice": voice_name,
            "response_format": "mp3"
        }

        try:
            async with httpx.AsyncClient() as client:
                # Use a larger timeout for network latency
                async with client.stream("POST", self.url, headers=self.headers, json=data, timeout=30.0) as response:
                    if response.status_code != 200:
                        error_text = await response.aread()
                        raise VoiceSynthesisError(f"OpenRouter API error {response.status_code}: {error_text.decode('utf-8')}")
                        
                    # Stream the MP3 chunks progressively
                    async for chunk in response.aiter_bytes(chunk_size=4096):
                        if chunk:
                            yield chunk
                            
        except httpx.RequestError as e:
            logger.error(f"OpenRouter Network Error: {e}")
            raise VoiceSynthesisError(f"Network error connecting to OpenRouter: {e}")
        except Exception as e:
            logger.error(f"Error yielding OpenRouter audio stream: {e}")
            raise VoiceSynthesisError(f"Stream interrupted: {e}")
