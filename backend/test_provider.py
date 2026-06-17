import asyncio
from dotenv import load_dotenv
load_dotenv()

from app.services.voice.mock_provider import MockProvider

async def test():
    try:
        prov = MockProvider()
        data = b''
        print("Synthesizing stream...")
        async for c in prov.synthesize_stream('Hello there', 'sarah'):
            data += c
        print('Total bytes:', len(data))
        print('First 10 bytes:', data[:10])
    except Exception as e:
        print("ERROR:", e)

if __name__ == "__main__":
    asyncio.run(test())
