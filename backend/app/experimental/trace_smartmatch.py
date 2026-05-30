import asyncio
import os
import sys

# Add backend directory to Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.experimental.semantic_matcher import calculate_experimental_semantic_score

async def main():
    resume = """
    Data Analyst Resume
    
    Skills: Python, SQL, Pandas, NumPy, Power BI, Excel, Analytics, Data Visualization.
    
    Experience:
    Hands-on data analytics experience in marketing domain.
    Designed and built a sports analytics dashboard project visualizing high-density player datasets.
    Highlight quantified achievements and dashboard project optimization.
    
    Certifications:
    IBM Data Science certification.
    """
    
    jd = "Data Analyst needing Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics"
    
    print("--- TRACING SMART MATCH SCORE END-TO-END ---")
    res = await calculate_experimental_semantic_score(resume, jd)
    print("\nRESULT:")
    import json
    print(json.dumps(res, indent=2))

if __name__ == "__main__":
    asyncio.run(main())
