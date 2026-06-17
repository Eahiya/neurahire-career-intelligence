import azure.cognitiveservices.speech as speechsdk
import os
from dotenv import load_dotenv

load_dotenv()

key = os.environ.get("AZURE_SPEECH_KEY")
region = os.environ.get("AZURE_SPEECH_REGION")

speech_config = speechsdk.SpeechConfig(subscription=key, region=region)
speech_config.set_speech_synthesis_output_format(speechsdk.SpeechSynthesisOutputFormat.Ogg16Khz16BitMonoOpus)

print("Test 1: audio_config=None")
try:
    synth1 = speechsdk.SpeechSynthesizer(speech_config=speech_config, audio_config=None)
    res1 = synth1.speak_text("Hello")
    print("Test 1 SUCCESS. Audio bytes:", len(res1.audio_data))
except Exception as e:
    print("Test 1 FAILED:", e)

print("Test 2: PullAudioOutputStream")
try:
    pull_stream = speechsdk.audio.PullAudioOutputStream()
    audio_config2 = speechsdk.audio.AudioOutputConfig(stream=pull_stream)
    synth2 = speechsdk.SpeechSynthesizer(speech_config=speech_config, audio_config=audio_config2)
    res2 = synth2.speak_text("Hello")
    print("Test 2 SUCCESS. Audio bytes:", len(res2.audio_data))
except Exception as e:
    print("Test 2 FAILED:", e)
