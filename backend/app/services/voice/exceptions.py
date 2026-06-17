class VoiceServiceError(Exception):
    """Base exception for all Voice Service errors."""
    pass

class VoiceAuthenticationError(VoiceServiceError):
    """Raised when provider authentication fails."""
    pass

class VoiceSynthesisError(VoiceServiceError):
    """Raised when text-to-speech synthesis fails."""
    pass

class VoiceProviderNotConfiguredError(VoiceServiceError):
    """Raised when a requested provider lacks required configuration."""
    pass
