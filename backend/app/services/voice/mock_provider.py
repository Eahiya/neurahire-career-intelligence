import edge_tts
from typing import AsyncGenerator
import logging
from app.services.voice.base_provider import BaseVoiceProvider
from app.services.voice.persona_registry import get_persona_config
from app.services.voice.ssml_orchestrator import SSMLOrchestrator
from app.services.voice.exceptions import VoiceSynthesisError

logger = logging.getLogger(__name__)

class MockProvider(BaseVoiceProvider):
    """
    Fallback Voice Provider utilizing the unofficial edge-tts package.
    Provides identical voice models (en-US-JennyNeural, etc.) for free 
    development and fallback resiliency without requiring Azure credentials.
    Outputs standard MP3 chunks.
    """
    
    async def synthesize_stream(self, text: str, persona_id: str) -> AsyncGenerator[bytes, None]:
        try:
            clean_msg = SSMLOrchestrator._clean_text(text)
            if not clean_msg:
                return

            persona = get_persona_config(persona_id)
            voice_name = persona["voice"]

            communicate = edge_tts.Communicate(clean_msg, voice_name)
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    yield chunk["data"]
                    
        except Exception as e:
            logger.error(f"MockProvider synthesis failed: {e}")
            raise VoiceSynthesisError(f"Fallback synthesis failed: {e}")
