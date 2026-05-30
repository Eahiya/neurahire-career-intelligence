# backend/app/experimental/benchmark_semantic.py
import asyncio
import time
from app.services.similarity import calculate_similarity as prod_similarity
from app.experimental.semantic_matcher import calculate_experimental_semantic_score

# Mock scenarios
SCENARIOS = [
    {
        "name": "Student vs ML Job",
        "resume": "Recent CS graduate with internship in web development. Familiar with Python and HTML.",
        "jd": "Machine Learning Engineer. Require PhD and experience with Transformers, PyTorch, and CUDA."
    },
    {
        "name": "Backend Senior vs Backend Job",
        "resume": "Senior Backend Engineer with 8 years of experience in Java, Spring Boot, and PostgreSQL. Led architecture for high-traffic APIs.",
        "jd": "Senior Java Developer. Experience with Spring Boot and SQL required."
    },
    {
        "name": "Career Switcher",
        "resume": "Former teacher with excellent communication skills, now certified in Data Analytics from a 6-month bootcamp.",
        "jd": "Data Analyst. Skills: SQL, Python, Tableau. 2 years experience preferred."
    }
]

async def run_benchmark():
    print(f"{'Scenario':<25} | {'Prod (TF-IDF)':<15} | {'Exp (Semantic)':<15} | {'Delta':<10}")
    print("-" * 75)
    
    for s in SCENARIOS:
        # Prod Score
        p_score, _, _, _ = prod_similarity(s["resume"], s["jd"])
        
        # Exp Score
        try:
            e_res = await calculate_experimental_semantic_score(s["resume"], s["jd"])
            e_score = e_res["semantic_match_score"]
        except Exception:
            e_score = 0.0
        
        delta = e_score - p_score
        
        print(f"{s['name']:<25} | {p_score:<15.2f} | {e_score:<15.2f} | {delta:<10.2f}")

if __name__ == "__main__":
    print("Starting Semantic Intelligence Benchmark...")
    asyncio.run(run_benchmark())
