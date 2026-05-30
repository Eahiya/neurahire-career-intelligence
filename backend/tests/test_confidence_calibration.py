# backend/tests/test_confidence_calibration.py
"""
Automated Confidence Calibration Verification Suite
--------------------------------------------------
Verifies structure penalties, section richness, timeline completeness,
contradiction flags, image warnings, and hybrid ambiguity adjustments.
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../')))

import pytest
from app.services.similarity import calculate_role_evidence
from app.services.resume_scoring import resume_scoring_pipeline

def test_calibration_very_short_resume_penalty():
    """
    PHASE 5: Verify that a very short resume (< 60 words) triggers the length penalty.
    """
    short_text = "=== SECTION: SKILLS ===\nPython, SQL, PyTorch."
    evidence = calculate_role_evidence(short_text, "Machine Learning Engineer")
    
    # Base raw matching would give high matching on skills, but short length should downgrade it
    assert evidence["confidence_score"] <= 35.0
    assert evidence["confidence"] == "Low"

def test_calibration_incomplete_timeline_penalty():
    """
    PHASE 5: Verify that missing chronological timeline data triggers a timeline penalty.
    """
    # Resume has sections and skills, but no dates in experience
    no_dates_text = """
    === SECTION: SKILLS ===
    Python, SQL, Tableau.
    === SECTION: EXPERIENCE ===
    Data Analyst at RetailCorp
    - Built business intelligence dashboards.
    - Wrote SQL warehouse queries.
    """
    evidence = calculate_role_evidence(no_dates_text, "Data Analyst")
    
    # Should get timeline penalty (-15.0) resulting in Medium confidence instead of High
    assert evidence["confidence_score"] <= 70.0
    assert evidence["confidence"] in ["Low", "Medium"]

def test_calibration_contradiction_penalty():
    """
    PHASE 5: Verify that crossing unrelated domains (e.g. chef culinary words in tech)
    triggers a strict contradiction penalty.
    """
    contradictory_text = """
    === SECTION: SKILLS ===
    Python, SQL, PyTorch, Baking, Culinary, Pastry, Menu Design.
    === SECTION: EXPERIENCE ===
    Head Chef at FoodPlace (2022 - Present)
    - Wrote python code to optimize kitchen operations.
    - Baked 100 loaves of bread daily using culinary techniques.
    """
    evidence = calculate_role_evidence(contradictory_text, "Machine Learning Engineer")
    
    # Contradiction should drop confidence significantly
    assert evidence["confidence_score"] <= 50.0
    assert evidence["confidence"] in ["Low", "Medium"]

def test_calibration_image_based_penalty():
    """
    PHASE 5: Verify that an image-based resume with text warning triggers massive calibration downgrades.
    """
    image_text = "IMAGE_BASED_RESUME_WARNING\n=== SECTION: SKILLS ===\nPython, SQL."
    evidence = calculate_role_evidence(image_text, "Data Analyst")
    
    assert evidence["confidence_score"] <= 35.0
    assert evidence["confidence"] == "Low"

def test_calibration_hybrid_confusion_penalty():
    """
    PHASE 5: Verify that hybrid designer-developer or tech-design overlaps trigger ambiguity penalties.
    """
    hybrid_text = """
    === SECTION: SKILLS ===
    Figma, Sketch, Wireframing, Python, SQL, Database.
    === SECTION: EXPERIENCE ===
    Hybrid UI Designer and Database Admin (2023 - Present)
    - Created design systems in Figma.
    - Managed relational database structures using SQL.
    """
    evidence = calculate_role_evidence(hybrid_text, "UX Designer")
    
    # Overlap should apply hybrid ambiguity penalty
    assert evidence["confidence_score"] <= 70.0

def test_calibration_clean_profile_high_confidence():
    """
    PHASE 6: Verify that a pristine, rich, aligned, chronological resume scores High confidence.
    """
    clean_text = """
    === SECTION: SUMMARY ===
    Senior Software Engineer with 8+ years of experience building enterprise microservices.
    === SECTION: SKILLS ===
    Python, Django, FastAPI, PostgreSQL, Redis, Docker, Git.
    === SECTION: EXPERIENCE ===
    Senior Backend Engineer at TechCorp (2020 - Present)
    - Architected high-performance FastAPI microservices serving millions of active users.
    - Optimized postgresql database queries to improve platform response times by 35%.
    - Managed containerized infrastructure deployments using Docker and CI/CD pipelines.
    === SECTION: EDUCATION ===
    Bachelor of Science in Computer Science - Stanford University (2012 - 2016)
    """
    evidence = calculate_role_evidence(clean_text, "Backend Engineer")
    
    assert evidence["confidence_score"] >= 71.0
    assert evidence["confidence"] == "High"
