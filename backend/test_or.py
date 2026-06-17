import os
import httpx
from dotenv import load_dotenv

load_dotenv()

key = os.environ.get("OPENROUTER_API_KEY", os.environ.get("AZURE_SPEECH_KEY"))

# Since the screenshot says Microsoft: MAI-Voice-2
model_id = "microsoft/mai-voice-2"

url = "https://openrouter.ai/api/v1/audio/speech"
headers = {
    "Authorization": f"Bearer {key}",
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "NeuraHire",
    "Content-Type": "application/json"
}

data = {
    "model": model_id,
    "input": "Hello from OpenRouter!",
    "voice": "en-US-JennyNeural"
}

print(f"Testing OpenRouter TTS with model {model_id}...")
try:
    with httpx.Client() as client:
        res = client.post(url, headers=headers, json=data, timeout=10)
        print("Status code:", res.status_code)
        if res.status_code == 200:
            print("SUCCESS! Audio bytes received:", len(res.content))
        else:
            print("ERROR:", res.text)
except Exception as e:
    print("Request failed:", e)
