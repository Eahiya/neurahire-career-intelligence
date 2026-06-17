from abc import ABC, abstractmethod
from typing import AsyncGenerator
import logging

logger = logging.getLogger(__name__)

class BaseVoiceProvider(ABC):
    """
    Abstract Base Class for all Voice Synthesis Providers.
    Ensures that any current or future provider (Azure, Gemini, OpenAI)
    adheres to the same robust streaming contract.
    """

    @abstractmethod
    async def synthesize_stream(self, text: str, persona_id: str) -> AsyncGenerator[bytes, None]:
        """
        Synthesizes speech from text and yields binary audio chunks progressively.
        
        Args:
            text: The raw text to synthesize.
            persona_id: The ID of the recruiter persona (e.g., 'sarah', 'elena').
            
        Yields:
            Binary audio data chunks ready for SSE transport.
            
        Raises:
            VoiceAuthenticationError: If provider credentials are invalid.
            VoiceSynthesisError: If synthesis fails.
        """
        pass
