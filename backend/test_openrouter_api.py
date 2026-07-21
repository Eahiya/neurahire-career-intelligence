import asyncio
import os
import logging
from dotenv import load_dotenv
from app.providers.openrouter_provider import OpenRouterProvider

load_dotenv()

# Setup logging to see the debug output
logging.basicConfig(level=logging.INFO)

async def test_openrouter():
    api_key = os.getenv("OPENROUTER_API_KEY")
    print(f"API Key starting with: {api_key[:10]}..." if api_key else "API Key is missing")
    
    provider = OpenRouterProvider(api_key=api_key)
    
    prompt = "Hello, say 'Test successful' if you can read this."
    
    print("\n--- Testing generate() ---")
    try:
        response = await provider.generate(prompt=prompt)
        print("Generate Response:", response)
    except Exception as e:
        print("Generate Error:", e)

    print("\n--- Testing generate_stream() ---")
    try:
        async for chunk in provider.generate_stream(prompt=prompt):
            print("Stream chunk:", chunk, end="", flush=True)
        print() # newline
    except Exception as e:
        print("Stream Error:", e)

if __name__ == "__main__":
    asyncio.run(test_openrouter())
