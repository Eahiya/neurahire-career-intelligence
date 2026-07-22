import os
import logging
from app.services.voice.base_provider import BaseVoiceProvider
from app.services.voice.mock_provider import MockProvider

logger = logging.getLogger(__name__)

# Cache the provider instance so we don't re-init on every turn
_PROVIDER_INSTANCE = None

def get_voice_provider() -> BaseVoiceProvider:
    """
    Factory method to retrieve the configured Voice Provider.
    Attempts to initialize AzureProvider if keys exist.
    Gracefully degrades to MockProvider if Azure is unavailable or errors out.
    """
    global _PROVIDER_INSTANCE

    if _PROVIDER_INSTANCE is not None:
        return _PROVIDER_INSTANCE

    # Highest priority: ElevenLabs (premium voices, internal edge-tts fallback)
    if os.environ.get("ELEVENLABS_API_KEY"):
        try:
            from app.services.voice.elevenlabs_provider import ElevenLabsProvider
            _PROVIDER_INSTANCE = ElevenLabsProvider()
            logger.info("Successfully initialized ElevenLabsProvider (primary voice).")
            return _PROVIDER_INSTANCE
        except Exception as e:
            logger.error(f"Failed to initialize ElevenLabsProvider, trying next provider: {e}")

    if os.environ.get("OPENROUTER_API_KEY"):
        try:
            from app.services.voice.openrouter_provider import OpenRouterVoiceProvider
            _PROVIDER_INSTANCE = OpenRouterVoiceProvider()
            logger.info("Successfully initialized production OpenRouterVoiceProvider.")
            return _PROVIDER_INSTANCE
        except Exception as e:
            logger.error(f"Failed to initialize OpenRouterVoiceProvider, falling back to MockProvider: {e}")
    
    # Fallback / Development mode
    _PROVIDER_INSTANCE = MockProvider()
    logger.info("Initialized fallback MockProvider (edge_tts).")
    return _PROVIDER_INSTANCE
