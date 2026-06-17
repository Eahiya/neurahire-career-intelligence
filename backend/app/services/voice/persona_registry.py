from app.services.voice.voice_types import PersonaConfig

VOICE_PERSONAS: dict[str, PersonaConfig] = {
    "sarah": {
        "voice": "en-US-JennyNeural",
        "style": "chat", # relaxed, empathetic
        "rate": "+0%",
        "pitch": "-2%",
    },
    "elena": {
        "voice": "en-GB-SoniaNeural",
        "style": "professional", # formal, fast-paced
        "rate": "+5%",
        "pitch": "-5%",
    },
    "razuba": {
        "voice": "en-US-GuyNeural",
        "style": "friendly", # engaging
        "rate": "+0%",
        "pitch": "+0%",
    },
    "david": {
        "voice": "en-US-ChristopherNeural",
        "style": "chat", # rigorous, analytical
        "rate": "-5%",
        "pitch": "-5%",
    }
}

def get_persona_config(persona_id: str) -> PersonaConfig:
    """Returns the voice configuration for a given persona, defaulting to Sarah."""
    return VOICE_PERSONAS.get(persona_id, VOICE_PERSONAS["sarah"])
