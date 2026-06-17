import asyncio
import os
import json
from dotenv import load_dotenv
load_dotenv()
from app.providers.openrouter_provider import OpenRouterProvider

async def test():
    try:
        provider = OpenRouterProvider(default_model='google/gemma-4-31b-it:free')
        prompt = """
        Return strictly a JSON object:
        {
          "evaluation": {
            "confidence_score": 80
          },
          "next_message": "Hello"
        }
        """
        response = await provider.generate(prompt)
        print("RAW RESPONSE:")
        print(response)
        
        # Test how interview_questions.py parses it
        text = response.replace("```json", "").replace("```", "").strip()
        print("PARSED JSON:")
        print(json.loads(text))
    except Exception as e:
        print("ERROR:", str(e))

asyncio.run(test())
