import re
from app.services.voice.persona_registry import get_persona_config

class SSMLOrchestrator:
    @staticmethod
    def _clean_text(text: str) -> str:
        """Removes markdown and unnecessary formatting before synthesis."""
        # Remove asterisks
        text = text.replace('*', '')
        # Remove code blocks
        text = re.sub(r'```.*?```', 'code snippet', text, flags=re.DOTALL)
        # Remove inline code ticks
        text = text.replace('`', '')
        # Remove URLs
        text = re.sub(r'http\S+', 'link', text)
        return text.strip()

    @staticmethod
    def _inject_pauses(text: str) -> str:
        """Injects subtle SSML pauses for punctuation to increase conversational realism."""
        # Replace specific punctuation with subtle breaks
        text = text.replace("...", ' <break time="400ms"/> ')
        text = text.replace("—", ' <break time="300ms"/> ')
        # We don't want to replace every period, let the Neural TTS handle natural sentence breaks.
        # But we can add breaks before questions.
        text = re.sub(r'([?.!])\s+([A-Z])', r'\1 <break time="200ms"/> \2', text)
        return text

    @classmethod
    def wrap_ssml(cls, text: str, persona_id: str) -> str:
        """Wraps the cleaned text in Azure Cognitive Services compatible SSML."""
        clean_text = cls._clean_text(text)
        paced_text = cls._inject_pauses(clean_text)
        
        persona = get_persona_config(persona_id)
        voice_name = persona["voice"]
        style = persona.get("style", "general")
        rate = persona.get("rate", "0%")
        pitch = persona.get("pitch", "0%")
        
        # Build SSML
        ssml = f"""<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="en-US">
    <voice name="{voice_name}">
        <mstts:express-as style="{style}">
            <prosody rate="{rate}" pitch="{pitch}">
                {paced_text}
            </prosody>
        </mstts:express-as>
    </voice>
</speak>"""
        return ssml
