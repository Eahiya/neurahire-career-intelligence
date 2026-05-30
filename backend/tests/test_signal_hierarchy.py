# backend/tests/test_signal_hierarchy.py
"""
Unit and Integration Tests for Intelligence Signal Hierarchy v1.0
-----------------------------------------------------------------
Verifies weighted evidence system, section confidence rankings, secondary signals
pathway preservation, role explanation objects, and full scoring integrations.
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../')))

import pytest
from app.services.similarity import calculate_role_evidence, detect_role_from_text
from app.services.resume_scoring import resume_scoring_pipeline

def test_weighted_evidence_system_experience_dominance():
    """
    Verify that experience has higher confidence weight than standalone skills keyword list.
    """
    # Resume A: Stuffed skills section, but NO experience or projects matching ML Engineer
    resume_skills_stuffed = """
    === SECTION: SUMMARY ===
    Aspiring engineer looking for entry-level opportunities in technology and software support.
    === SECTION: SKILLS ===
    PyTorch, TensorFlow, Scikit-Learn, Deep Learning, Machine Learning, Python, SQL, Git.
    === SECTION: EXPERIENCE ===
    Sales Representative at ShoeStore (2022 - Present)
    - Helped retail customers locate, fit, and purchase shoes, providing high-quality service and maintaining the display floor.
    - Managed cash register operations, handled cash and card payments, performed daily inventory audits, and drafted sales reports.
    """
    
    # Resume B: Moderate skills, but strong professional experience matching ML Engineer
    resume_strong_exp = """
    === SECTION: SUMMARY ===
    Experienced Engineer specializing in artificial intelligence systems, neural networks, and scalable pipeline development.
    === SECTION: SKILLS ===
    Python, SQL, PyTorch, Git.
    === SECTION: EXPERIENCE ===
    Machine Learning Engineer at TechCorp (2023 - Present)
    - Formulated PyTorch deep learning networks for high-throughput image recognition and natural language analysis models.
    - Engineered neural networks for scale, reducing model inference latency by 45% and optimizing training workflows on cloud infrastructure.
    """
    
    evidence_stuffed = calculate_role_evidence(resume_skills_stuffed, "Machine Learning Engineer")
    evidence_exp = calculate_role_evidence(resume_strong_exp, "Machine Learning Engineer")
    
    # Due to weights (Experience 0.40 > Skills 0.20), Resume B (strong exp) must outscore Resume A (skills stuffed)
    assert evidence_exp["confidence_score"] > evidence_stuffed["confidence_score"]
    assert evidence_exp["confidence"] in ["Medium", "High"]

def test_secondary_signals_ux_pathway():
    """
    Verify that UI/UX + React secondary signals successfully preserve UX Designer pathways.
    """
    resume_hybrid = """
    === SECTION: SUMMARY ===
    Passionate and detail-oriented hybrid Product Designer and Frontend Engineer with over 4 years of experience designing beautiful user interfaces and building highly responsive web applications.
    === SECTION: SKILLS ===
    Figma, Sketch, Adobe Creative Suite, UI design, UX wireframing, usability testing, prototyping, React, Javascript, HTML, CSS, TailwindCSS, Git, Agile.
    === SECTION: EXPERIENCE ===
    Product Designer at DesignCorp (2024 - Present)
    - Created comprehensive design systems in Figma, reducing front-end development implementation time by 30%.
    - Wrote clean, production-ready frontend React components, maintaining high visual fidelity and pixel-perfect design standards.
    - Conducted usability testing sessions with real users to iterate on interface wireframes and interactive prototypes.
    """
    
    # Without secondary signal boost, a designer might get overpowered by pure frontend
    evidence_with_boost = calculate_role_evidence(resume_hybrid, "UX Designer")
    
    assert "Preserved UX Pathway via React + UI/UX secondary signals" in evidence_with_boost["secondary_signals"]
    assert evidence_with_boost["confidence_score"] >= 35.0

def test_secondary_signals_cybersecurity_pathway():
    """
    Verify that Cloud + Security secondary signals successfully preserve Cybersecurity pathways.
    """
    resume_hybrid = """
    === SECTION: SUMMARY ===
    Dedicated Cloud Security Analyst and Information Security Specialist with a solid track record of securing distributed cloud architectures and managing enterprise network defenses.
    === SECTION: SKILLS ===
    Cybersecurity, threat analysis, siem, AWS, Cloud Security, Penetration Testing, Wireshark, Python, Linux, Network Security, IAM policies, Git.
    === SECTION: EXPERIENCE ===
    Security Analyst at ThreatCorp (2024 - Present)
    - Monitored network traffic using Wireshark and configured SIEM dashboards for real-time threat intelligence.
    - Implemented robust AWS IAM security policies and conducted penetration testing on staging environments to mitigate security vulnerabilities.
    - Performed regular log analysis and incident response procedures to maintain high system integrity.
    """
    
    evidence = calculate_role_evidence(resume_hybrid, "Cybersecurity Analyst")
    
    assert "Preserved Cybersecurity Pathway via Cloud + Security secondary signals" in evidence["secondary_signals"]
    assert evidence["confidence_score"] >= 35.0

def test_secondary_signals_ai_research_pathway():
    """
    Verify that Research + Engineering secondary signals successfully preserve AI Research Scientist pathways.
    """
    resume_hybrid = """
    === SECTION: SUMMARY ===
    Machine Learning Researcher and AI Engineer with a strong academic background in deep learning, neural network architectures, and advanced natural language processing.
    === SECTION: SKILLS ===
    Python, PyTorch, Deep Learning, Publications, Academic Paper, TensorFlow, Natural Language Processing, Computer Vision, Git.
    === SECTION: EXPERIENCE ===
    Undergraduate Research Assistant at CMU AI Lab (2024 - Present)
    - Formulated neural networks in PyTorch for large-scale language modeling experiments and analyzed model convergence rates.
    - Published a machine learning research paper at NeurIPS, presenting novel training strategies for deep architectures.
    - Collaborated with principal investigators to draft academic manuscripts and validate experimental results on GPU clusters.
    """
    
    evidence = calculate_role_evidence(resume_hybrid, "AI Research Scientist")
    
    assert "Preserved AI Research Pathway via Research + Engineering secondary signals" in evidence["secondary_signals"]
    assert evidence["confidence_score"] >= 35.0

def test_role_evidence_explanation_object():
    """
    Verify that calculate_role_evidence returns a highly detailed explanation object.
    """
    resume_text = """
    === SECTION: SKILLS ===
    Python, SQL, Tableau.
    === SECTION: EXPERIENCE ===
    Data Analyst at RetailCorp (2023 - Present)
    - Built Tableau business intelligence dashboards.
    - Pulled raw sales data using SQL warehouse queries.
    """
    
    explanation = calculate_role_evidence(resume_text, "Data Analyst")
    
    assert "role" in explanation
    assert "confidence" in explanation
    assert "confidence_score" in explanation
    assert "why_selected" in explanation
    assert "signal_strengths" in explanation
    assert "experience" in explanation["signal_strengths"]
    assert "projects" in explanation["signal_strengths"]
    assert "skills" in explanation["signal_strengths"]
    assert "education" in explanation["signal_strengths"]
    assert "certifications" in explanation["signal_strengths"]

def test_scoring_pipeline_integration():
    """
    Verify that the role evidence explanation object is fully included in the unified scoring pipeline results.
    """
    resume_text = """
    === SECTION: SKILLS ===
    Python, SQL, Tableau.
    === SECTION: EXPERIENCE ===
    Data Analyst at RetailCorp (2023 - Present)
    - Built Tableau business intelligence dashboards.
    - Pulled raw sales data using SQL warehouse queries.
    """
    
    job_text = "Looking for a Data Analyst with SQL and Tableau skills."
    
    results = resume_scoring_pipeline(resume_text, job_text)
    
    assert "role_evidence_explanation" in results
    assert results["role_evidence_explanation"]["role"] in results["recommended_roles"]
    assert results["role_evidence_explanation"]["confidence_score"] > 40.0
