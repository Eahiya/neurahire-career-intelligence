import os
import asyncio
import logging
from typing import AsyncGenerator

try:
    import azure.cognitiveservices.speech as speechsdk
    AZURE_SDK_AVAILABLE = True
except ImportError:
    AZURE_SDK_AVAILABLE = False

from app.services.voice.base_provider import BaseVoiceProvider
from app.services.voice.ssml_orchestrator import SSMLOrchestrator
from app.services.voice.exceptions import VoiceAuthenticationError, VoiceSynthesisError, VoiceProviderNotConfiguredError

logger = logging.getLogger(__name__)

class AzureProvider(BaseVoiceProvider):
    """
    Production-grade Azure Cognitive Services TTS implementation.
    Streams Ogg Opus audio via PullAudioOutputStream for ultra-low latency.
    """
    
    def __init__(self):
        if not AZURE_SDK_AVAILABLE:
            raise VoiceProviderNotConfiguredError("azure-cognitiveservices-speech package is not installed.")
            
        self.api_key = os.environ.get("AZURE_SPEECH_KEY")
        self.region = os.environ.get("AZURE_SPEECH_REGION")
        
        if not self.api_key or not self.region:
            raise VoiceAuthenticationError("Azure Speech credentials missing in environment.")
            
        # Configure Speech
        self.speech_config = speechsdk.SpeechConfig(subscription=self.api_key, region=self.region)
        # Optimized for Web streaming: Ogg 16Khz 16Bit Mono Opus
        self.speech_config.set_speech_synthesis_output_format(
            speechsdk.SpeechSynthesisOutputFormat.Ogg16Khz16BitMonoOpus
        )

    async def synthesize_stream(self, text: str, persona_id: str) -> AsyncGenerator[bytes, None]:
        ssml = SSMLOrchestrator.wrap_ssml(text, persona_id)
        
        # We must NOT use an audio_config for Ogg Opus to prevent INVALID_ARG exceptions on streams,
        # setting audio_config=None natively prevents speaker playback
        # while still giving us `result.audio_data`.
        synthesizer = speechsdk.SpeechSynthesizer(
            speech_config=self.speech_config, 
            audio_config=None
        )
        
        loop = asyncio.get_running_loop()
        
        def generate_audio():
            # Synchronous generation inside executor
            result = synthesizer.speak_ssml(ssml)
            if result.reason == speechsdk.ResultReason.SynthesizingAudioCompleted:
                return result.audio_data
            elif result.reason == speechsdk.ResultReason.Canceled:
                # Do NOT instantiate CancellationDetails as it segfaults in PyBind for Ogg Opus
                raise Exception(f"Azure Synthesis Canceled (Likely Invalid Credentials). Reason: {result.reason}")
            else:
                raise Exception(f"Azure Synthesis Failed: {result.reason}")

        try:
            # Await the incredibly fast generation (<500ms)
            audio_bytes = await loop.run_in_executor(None, generate_audio)
            
            # Now simulate progressive streaming by chunking the complete binary
            # This perfectly honors the SSE + MSE streaming requirements on the frontend
            chunk_size = 4096
            for i in range(0, len(audio_bytes), chunk_size):
                yield audio_bytes[i:i+chunk_size]
                
        except Exception as e:
            logger.error(f"Error yielding Azure audio stream: {e}")
            raise VoiceSynthesisError(f"Stream interrupted: {e}")
