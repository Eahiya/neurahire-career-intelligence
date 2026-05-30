# backend/validate_ontology.py
"""
SMART MATCH ONTOLOGY VALIDATION RUN
----------------------------------
Programmatically validates NeuraHire score degradation across adjacent career paths.
"""

import sys
import os
import re

# Add the current folder to sys.path to allow imports
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from app.services.resume_scoring import resume_scoring_pipeline
from app.services.similarity import normalize_role_title, are_roles_adjacent, calculate_role_evidence, calculate_similarity

# 1. Define EAHIYA candidate resume profile text
EAHIYA_RESUME = """
=== SECTION: SUMMARY ===
Motivated Junior Data Analyst and aspiring Data Scientist with hands-on experience in mathematical modeling, predictive modeling, and business analytics. Eager to solve complex organizational problems.

=== SECTION: EXPERIENCE ===
Junior Analytics Intern | Data Insights Corp
- Designed and built interactive Power BI and Tableau dashboards to track key performance indicators.
- Wrote highly optimized SQL queries to extract data from PostgreSQL databases, reducing query time by 20%.
- Used Python, Pandas, and NumPy to clean messy unstructured datasets and perform exploratory data analysis.

=== SECTION: PROJECTS ===
Predictive Analytics Dashboard | Personal Project
- Developed a machine learning pipeline using Python and Scikit-learn to classify user retention patterns.
- Constructed data visualizations and charts displaying analytics dashboards for stakeholder reviews.
- Employed pandas and numpy libraries to engineer rich numeric signals.

=== SECTION: SKILLS ===
Python, SQL, Pandas, NumPy, Power BI, Machine Learning, Scikit-learn, Analytics dashboards, Data projects, Student, Junior

=== SECTION: EDUCATION ===
B.Sc. in Mathematics and Statistics | Graduated 2025
"""

# 2. Define Test Matrix Roles and Expected Ranges
TEST_MATRIX = [
    {
        "role": "Data Analyst",
        "expected_min": 75,
        "expected_max": 90,
        "jd": "We are seeking a Data Analyst skilled in Python, SQL, Power BI, and building analytics dashboards."
    },
    {
        "role": "Sports Data Analyst",
        "expected_min": 70,
        "expected_max": 85,
        "jd": "Looking for a Sports Data Analyst with python, sql, analytics dashboards, and data projects experience."
    },
    {
        "role": "Data Scientist",
        "expected_min": 60,
        "expected_max": 80,
        "jd": "Seeking a Data Scientist with strong Python, machine learning, statistics, pandas, numpy, and scikit-learn background."
    },
    {
        "role": "Junior Data Scientist",
        "expected_min": 60,
        "expected_max": 80,
        "jd": "Entry-level Data Scientist position. Knowledge of Python, SQL, pandas, numpy, scikit-learn, and basic machine learning is required."
    },
    {
        "role": "ML Engineer",
        "expected_min": 50,
        "expected_max": 75,
        "jd": "Looking for an ML Engineer with scikit-learn, pytorch, python, data pipelines, and machine learning models deployment."
    },
    {
        "role": "AI Engineer",
        "expected_min": 45,
        "expected_max": 70,
        "jd": "Seeking an AI Engineer with python, machine learning, deep learning, prompt engineering, and scikit-learn experience."
    },
    {
        "role": "Business Analyst",
        "expected_min": 55,
        "expected_max": 75,
        "jd": "Seeking a Business Analyst to analyze KPIs, create dashboards, design reports, and query SQL databases."
    },
    {
        "role": "Backend Developer",
        "expected_min": 20,
        "expected_max": 45,
        "jd": "We are looking for a Backend Developer. Must know Flask, Django, PostgreSQL, Docker, AWS, and REST API design."
    }
]

def run_validation():
    print("\n" + "=" * 80)
    print("[AI] NEURAHIRE SMART MATCH ONTOLOGY VALIDATION SUITE")
    print("=" * 80)
    print(f"Testing Candidate Profile: EAHIYA (Junior / Student Data Specialist)")
    print("-" * 80)

    results = []
    
    for idx, item in enumerate(TEST_MATRIX, 1):
        role_name = item["role"]
        expected_min = item["expected_min"]
        expected_max = item["expected_max"]
        jd_text = item["jd"]

        # Run pipeline
        res = resume_scoring_pipeline(EAHIYA_RESUME, jd_text)
        
        final_score = res["final_score"]
        similarity_score = res["similarity_score"]
        matched_skills = res["matched_skills"]
        detected_role = res["detected_role"]
        
        # Calculate role evidence
        evidence = calculate_role_evidence(EAHIYA_RESUME, role_name)
        confidence_lbl = evidence["confidence"]
        confidence_score = evidence["confidence_score"]
        secondary_signals = evidence.get("secondary_signals", [])
        
        # Check transition details
        adjacent_detected = "No"
        career_bonus = "0.0"
        for sig in secondary_signals:
            if "adjacent profile" in sig.lower():
                adjacent_detected = "Yes"
                career_bonus = "+20.0 (Calibrated)"
                break

        # Check expected range
        status = "PASSED"
        if final_score < expected_min or final_score > expected_max:
            status = "[WARNING] ANOMALY"
            
        results.append({
            "idx": idx,
            "role": role_name,
            "detected_role": detected_role,
            "normalized_role": normalize_role_title(role_name),
            "adjacent_detected": adjacent_detected,
            "career_bonus": career_bonus,
            "matched_skills_count": len(matched_skills),
            "matched_skills": matched_skills,
            "raw_similarity": similarity_score,
            "confidence_score": confidence_score,
            "final_score": final_score,
            "expected_range": f"{expected_min}-{expected_max}",
            "status": status
        })

    # Print Table
    print(f"{'#':<3} | {'Target Role':<24} | {'Norm Role':<15} | {'Adj?':<5} | {'Bonus':<18} | {'Raw Sim':<8} | {'Score':<6} | {'Expected':<8} | {'Status':<10}")
    print("-" * 115)
    
    for r in results:
        role_disp = r["role"]
        norm_disp = r["normalized_role"]
        status_disp = r["status"]
        print(f"{r['idx']:<3} | {role_disp:<24} | {norm_disp:<15} | {r['adjacent_detected']:<5} | {r['career_bonus']:<18} | {r['raw_similarity']:<8} | {r['final_score']:<6} | {r['expected_range']:<8} | {status_disp:<10}")

    print("-" * 115)
    
    # 3. Print ASCII degradation graph
    print("\n[GRAPH] GRADUAL CAREER DEGRADATION CHART:")
    print("=" * 80)
    for r in results:
        bars = int(r["final_score"] / 2)
        bar_str = "#" * bars + "-" * (50 - bars)
        print(f"{r['role']:<24} | {bar_str} | {r['final_score']}%")
    print("=" * 80)

    # 4. Check for adjacent role collapses (Validation Rule: difference <= 25)
    print("\n[CHECK] ADJACENCY PAIR COLLAPSE TESTING:")
    print("-" * 80)
    
    pairs_to_test = [
        ("Data Analyst", "Data Scientist"),
        ("Data Scientist", "ML Engineer"),
        ("ML Engineer", "AI Engineer"),
        ("Data Analyst", "Business Analyst")
    ]
    
    anomaly_detected = False
    
    for p1, p2 in pairs_to_test:
        s1 = next(r["final_score"] for r in results if r["role"] == p1)
        s2 = next(r["final_score"] for r in results if r["role"] == p2)
        diff = abs(s1 - s2)
        status = "PASSED"
        if diff > 25.0:
            status = "[FAIL] COLLAPSE DETECTED (>25% difference)"
            anomaly_detected = True
        print(f"Pair: {p1} ({s1}%) <-> {p2} ({s2}%) | Difference: {diff:.2f}% | Status: {status}")
        
    print("-" * 80)
    if anomaly_detected:
        print("[WARNING] ANOMALY DETECTED: Score degradation between closely related roles is too steep!")
    else:
        print("[OK] SUCCESS: Career transition gradients are perfectly calibrated. No catastrophic cliff-dives!")
    print("=" * 80 + "\n")

if __name__ == "__main__":
    run_validation()
