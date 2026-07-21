import asyncio
import sys
import os

# Add backend dir to python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '.')))

from app.services.llm_gateway import llm_gateway
from app.config import settings

async def main():
    prompt = """
    You are an expert career coach and technical recruiter.
    Analyze this resume for a "Data Analysis" role.
    Resume:
    John Doe
    Skills: Python, SQL, Excel, Data Visualization.
    Experience: Data Analyst at Tech Corp, cleaned data and created dashboards.
    
    Please provide recommendations for missing skills to learn.
    STRICT REQUIREMENT: Output valid JSON.
    """
    
    print(f"Configured LLM_PROVIDER: {settings.LLM_PROVIDER}")
    print(f"Number of active providers: {len(llm_gateway.providers)}")
    print("Sending prompt to LLM Gateway...")
    
    try:
        res = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        print("\n--- LLM RESPONSE ---")
        print(res)
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(main())
