from typing import TypedDict, Optional

class PersonaConfig(TypedDict):
    """Configuration for a Recruiter Persona's voice characteristics."""
    voice: str          # Azure/edge-tts fallback voice name
    eleven_voice: str   # ElevenLabs premade voice ID (primary provider)
    style: str
    rate: str
    pitch: str
    
class VoiceChunkPayload(TypedDict):
    """Payload representing an audio chunk."""
    type: str  # "audio_chunk" or "audio_full"
    data: str  # Base64 encoded audio
    format: str # Audio format, e.g., "ogg" or "mp3"
