import logging
from typing import AsyncGenerator

import httpx

from app.config import settings
from app.services.voice.base_provider import BaseVoiceProvider
from app.services.voice.persona_registry import get_persona_config
from app.services.voice.ssml_orchestrator import SSMLOrchestrator
from app.services.voice.exceptions import VoiceSynthesisError

logger = logging.getLogger("neurahire.voice.elevenlabs")


class ElevenLabsProvider(BaseVoiceProvider):
    """
    Primary production voice provider using the ElevenLabs streaming TTS API.

    Each persona maps to a gender-matched premade ElevenLabs voice
    (persona_registry's `eleven_voice`). If a synthesis call fails at runtime
    (quota exhausted, network error), it transparently falls back to the free
    edge-tts provider so interviews never go silent mid-session.
    """

    def __init__(self):
        self.api_key = settings.ELEVENLABS_API_KEY
        if not self.api_key:
            raise VoiceSynthesisError("ELEVENLABS_API_KEY is not configured.")
        self.model_id = settings.ELEVENLABS_MODEL

    async def synthesize_stream(self, text: str, persona_id: str) -> AsyncGenerator[bytes, None]:
        clean_msg = SSMLOrchestrator._clean_text(text)
        if not clean_msg:
            return

        persona = get_persona_config(persona_id)
        voice_id = persona.get("eleven_voice")
        if not voice_id:
            # Persona without an ElevenLabs mapping — use the edge-tts voice.
            async for chunk in self._fallback_stream(text, persona_id):
                yield chunk
            return

        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/stream"
        payload = {
            "text": clean_msg,
            "model_id": self.model_id,
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
        }
        headers = {"xi-api-key": self.api_key, "Content-Type": "application/json"}

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", url, headers=headers, json=payload) as resp:
                    if resp.status_code != 200:
                        body = (await resp.aread()).decode(errors="replace")[:200]
                        raise VoiceSynthesisError(
                            f"ElevenLabs TTS failed: HTTP {resp.status_code} - {body}"
                        )
                    async for chunk in resp.aiter_bytes():
                        if chunk:
                            yield chunk
        except Exception as e:
            # Real degradation path: quota/network failures fall back to
            # edge-tts (same neural-voice tech as before) instead of silence.
            logger.warning(f"ElevenLabs synthesis failed ({e}); falling back to edge-tts.")
            async for chunk in self._fallback_stream(text, persona_id):
                yield chunk

    async def _fallback_stream(self, text: str, persona_id: str) -> AsyncGenerator[bytes, None]:
        from app.services.voice.mock_provider import MockProvider
        async for chunk in MockProvider().synthesize_stream(text, persona_id):
            yield chunk
