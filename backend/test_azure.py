import asyncio
from app.services.voice.azure_provider import AzureProvider
from dotenv import load_dotenv

load_dotenv()

async def main():
    prov = AzureProvider()
    print("Testing synthesize_stream...")
    count = 0
    try:
        async for chunk in prov.synthesize_stream('Hello world', 'sarah'):
            count += 1
            print(f"Got chunk {count}, size: {len(chunk)} bytes")
        print("Done")
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    asyncio.run(main())
