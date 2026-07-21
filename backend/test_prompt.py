import requests
import os
import json
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("NVIDIA_API_KEY")
MODEL = os.getenv("LLM_MODEL", "stepfun-ai/step-3.7-flash")

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

payload = {
    "model": MODEL,
    "messages": [
        {"role": "user", "content": "Return the JSON: {\"test\": 123}"}
    ],
    "max_tokens": 100
}

print(f"Testing model: {MODEL}")
res = requests.post("https://integrate.api.nvidia.com/v1/chat/completions", headers=headers, json=payload)
print("Status Code:", res.status_code)
try:
    print("Response JSON:\n", json.dumps(res.json(), indent=2))
except:
    print("Raw Response:", res.text)
