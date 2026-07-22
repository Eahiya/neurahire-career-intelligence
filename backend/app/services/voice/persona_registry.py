from app.services.voice.voice_types import PersonaConfig

# Persona IDs match the frontend roster (frontend/src/data/interviewers.js).
# Each persona's voice is GENDER-MATCHED to its profile: female interviewers
# get female neural voices, male interviewers get male neural voices.
# All voice names are supported by both Azure Speech and edge-tts.
VOICE_PERSONAS: dict[str, PersonaConfig] = {
    # Priya Sharma — IN English, female, warm & encouraging
    "priya": {
        "voice": "en-IN-NeerjaNeural",
        "style": "chat",
        "rate": "+0%",
        "pitch": "+0%",
    },
    # Emma Clarke — UK English, female, precise & formal
    "emma": {
        "voice": "en-GB-SoniaNeural",
        "style": "professional",
        "rate": "+5%",
        "pitch": "-5%",
    },
    # James Carter — US English, male, direct & fast-paced
    "james": {
        "voice": "en-US-GuyNeural",
        "style": "friendly",
        "rate": "+5%",
        "pitch": "+0%",
    },
    # Arjun Mehta — IN English, male, analytical & probing
    "arjun": {
        "voice": "en-IN-PrabhatNeural",
        "style": "chat",
        "rate": "-3%",
        "pitch": "-3%",
    },
}

# Old persona IDs (from earlier frontend/registry versions) map to the
# closest current persona so stale clients keep a sensible, gender-correct voice.
LEGACY_ALIASES: dict[str, str] = {
    "payal": "priya",
    "sarah": "priya",
    "elena": "emma",
    "john": "james",
    "razuba": "james",
    "kapil": "arjun",
    "david": "arjun",
}


def get_persona_config(persona_id: str) -> PersonaConfig:
    """Returns the voice configuration for a persona, defaulting to Priya."""
    resolved = LEGACY_ALIASES.get(persona_id, persona_id)
    return VOICE_PERSONAS.get(resolved, VOICE_PERSONAS["priya"])
