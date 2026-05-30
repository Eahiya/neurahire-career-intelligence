# backend/tests/test_student_calibration.py
"""
Automated Student & Junior Intelligence Calibration Test Suite
--------------------------------------------------------------
Verifies that student, fresh graduate, and junior profiles receive fair, 
calibrated scores, do not get penalized for short word counts or missing timelines, 
and avoid raw job description keyword leakage.
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../')))

import pytest
from app.services.resume_scoring import resume_scoring_pipeline
from app.services.similarity import calculate_similarity

def test_student_data_analyst_score_calibration():
    """
    Verify that a strong student profile applying for a Sports Data Analyst JD
    receives calibrated scores above the 45% student floor.
    """
    resume_text = """
    === SECTION: EDUCATION ===
    University of Washington, BS in Statistics (Class of 2026)
    GPA: 3.8
    
    === SECTION: SKILLS ===
    Python, SQL, Pandas, NumPy, Power BI, Scikit-learn, Machine Learning, Data Visualization, Excel, Tableau, Sports Analytics, Git
    
    === SECTION: PROJECTS ===
    Seattle Sports Analytics Hackathon Champion (2025)
    - Developed a predictive model in Python using Pandas and Scikit-learn to forecast player metrics.
    - Designed an interactive Tableau dashboard to visualize team efficiency and game trends.
    """
    
    jd_text = """
    Sports Data Analyst Internship
    Looking for students with hands-on experience in visualization dashboards and statistics.
    Requirements: Python, SQL, Pandas, NumPy, Power BI, Scikit-learn, Machine Learning, Tableau, Sports Analytics, statistics.
    """
    
    results = resume_scoring_pipeline(resume_text, jd_text)
    
    print(f"Student Data Analyst - Final Score: {results['final_score']}%, Similarity: {results['similarity_score']}%, AI Relevance: {results['ai_score']}%")
    
    # Should satisfy floor requirements (>= 45% for Students)
    assert results["similarity_score"] >= 45.0
    assert results["ai_score"] >= 45.0
    assert results["final_score"] >= 45.0
    
    # Ensure no leaked fluff/fake skills (hands-on, students, apply)
    for sug in results["suggestions"]:
        sug_lower = sug.lower()
        assert not any(bad in sug_lower for bad in ["hands-on", "students", "apply", "encouraged", "responsibilities"])

def test_fresh_graduate_calibration():
    """
    Verify that a fresh graduate profile receives scores above the 50% fresh grad floor.
    """
    resume_text = """
    === SECTION: EDUCATION ===
    Bachelor of Science in Computer Science, Oregon State University (Graduated 2025)
    
    === SECTION: SKILLS ===
    Python, SQL, Git, GitHub, Docker, AWS, FastAPI, Docker, CI/CD, React, PostgreSQL
    
    === SECTION: PROJECTS ===
    Capstone E-Commerce Platform
    - Developed the secure backend using FastAPI, Python, and PostgreSQL.
    - Deployed containerized environments using Docker and hosted on AWS.
    """
    
    jd_text = """
    Junior Software Engineer
    Requirements: Python, SQL, Git, FastAPI, Docker, AWS, PostgreSQL.
    """
    
    results = resume_scoring_pipeline(resume_text, jd_text)
    
    print(f"Fresh Graduate - Final Score: {results['final_score']}%, Similarity: {results['similarity_score']}%, AI Relevance: {results['ai_score']}%")
    
    # Should satisfy floor requirements (>= 50% for Fresh Graduates)
    assert results["similarity_score"] >= 50.0
    assert results["ai_score"] >= 50.0
    assert results["final_score"] >= 50.0

def test_junior_developer_calibration():
    """
    Verify that a junior developer profile with ~1-2 years experience receives scores above the 55% junior floor.
    """
    resume_text = """
    === SECTION: EXPERIENCE ===
    Associate Software Engineer at DevCorp (2024 - Present)
    - Developed backend services using Python, Flask, and PostgreSQL.
    - Improved database query performance by 25% with optimized SQL indexes.
    
    === SECTION: SKILLS ===
    Python, SQL, Flask, Git, Docker, PostgreSQL, HTML, CSS, JavaScript
    
    === SECTION: PROJECTS ===
    Personal Dashboard Project
    - Integrated third-party REST APIs and managed states using JavaScript.
    """
    
    jd_text = """
    Junior Software Engineer
    Looking for a motivated junior developer.
    Requirements: Python, SQL, Flask, Git, Docker, PostgreSQL, JavaScript.
    """
    
    results = resume_scoring_pipeline(resume_text, jd_text)
    
    print(f"Junior Dev - Final Score: {results['final_score']}%, Similarity: {results['similarity_score']}%, AI Relevance: {results['ai_score']}%")
    
    # Should satisfy floor requirements (>= 55% for Juniors)
    assert results["similarity_score"] >= 55.0
    assert results["ai_score"] >= 55.0
    assert results["final_score"] >= 55.0

def test_bad_fit_role_no_boosting():
    """
    Verify that a bad-fit role (e.g. chef applying for an ML Engineer job) 
    does NOT trigger the student/junior floors because of low skill matches.
    """
    chef_text = """
    === SECTION: EXPERIENCE ===
    Pastry Cook at SweetDelights (2024 - Present)
    - Baked fine pastries and designed wedding cake menus.
    
    === SECTION: SKILLS ===
    Baking, Culinary Arts, Menu Design, Kitchen Operations, Dessert Decoration
    """
    
    jd_text = """
    Machine Learning Engineer
    Requirements: Python, SQL, PyTorch, TensorFlow, Scikit-learn, Deep Learning.
    """
    
    results = resume_scoring_pipeline(chef_text, jd_text)
    
    # Should receive low scores without any flooring
    assert results["similarity_score"] < 20.0
    assert results["final_score"] < 30.0

def test_dense_keyword_spam_no_boosting():
    """
    Verify that dense keyword spam (listing skills without project signals or education proof)
    does not trigger student/junior floors because of low role confidence.
    """
    spam_text = """
    Python SQL Pandas NumPy Power BI Scikit-learn Machine Learning Tableau Statistics Git Excel Sports Analytics.
    """
    
    jd_text = """
    Sports Data Analyst
    Requirements: Python, SQL, Pandas, NumPy, Power BI, Scikit-learn, Machine Learning, Tableau.
    """
    
    results = resume_scoring_pipeline(spam_text, jd_text)
    
    # Since confidence score is low due to severe format/timeline/project deficits, floors should not trigger
    assert results["role_evidence_explanation"]["confidence_score"] < 40.0
    assert results["similarity_score"] < 35.0
