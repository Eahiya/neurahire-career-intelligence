# =========================================
# backend/tests/test_layout_intelligence.py
# Layout Intelligence Hardening Tests
# =========================================

import pytest
import re
from app.services.resume_parser import (
    _cluster_and_sort_blocks,
    _extract_and_format_sections,
    calculate_resume_structure_score
)
from app.evaluation.real_world.real_world_runner import heuristic_extract_experience
from app.services.resume_scoring import resume_scoring_pipeline

def test_two_column_block_sorting():
    """Verify that multi-column coordinate-aware block sorting isolates left and right columns cleanly."""
    # Left column: x coordinates in [20, 200], Right column: x coordinates in [280, 500]
    blocks = [
        (280, 150, 450, 180, "Right Column Experience 1", 0, 0),
        (20, 100, 180, 120, "Left Column Header (Skills)", 1, 0),
        (20, 200, 180, 220, "Left Column Skill: Python", 2, 0),
        (280, 100, 480, 120, "Right Column Header (Work)", 3, 0),
    ]
    
    sorted_blocks, is_two_col = _cluster_and_sort_blocks(blocks)
    
    assert is_two_col is True
    # In sorted blocks, all left column blocks must come first (top-to-bottom), then right column blocks (top-to-bottom)
    block_texts = [b[4] for b in sorted_blocks]
    
    # Left column top-to-bottom
    assert "Left Column Header" in block_texts[0]
    assert "Left Column Skill" in block_texts[1]
    
    # Right column top-to-bottom
    assert "Right Column Header" in block_texts[2]
    assert "Right Column Experience" in block_texts[3]


def test_single_column_block_sorting():
    """Verify that a single column resume sorts top-to-bottom without column splitting."""
    blocks = [
        (40, 300, 500, 350, "Third Block", 0, 0),
        (40, 100, 500, 150, "First Block", 1, 0),
        (40, 200, 500, 250, "Second Block", 2, 0),
    ]
    
    sorted_blocks, is_two_col = _cluster_and_sort_blocks(blocks)
    
    assert is_two_col is False
    block_texts = [b[4] for b in sorted_blocks]
    assert block_texts == ["First Block", "Second Block", "Third Block"]


def test_section_reordering_and_grouping():
    """Verify that sections are grouped by headers regardless of their physical ordering in blocks."""
    blocks = [
        (20, 100, 200, 120, "SKILLS", 0, 0),
        (20, 130, 200, 150, "Python, SQL, AWS", 1, 0),
        (20, 200, 200, 220, "SUMMARY", 2, 0),
        (20, 230, 200, 250, "Experienced data analyst seeking role.", 3, 0),
        (20, 300, 200, 320, "EXPERIENCE", 4, 0),
        (20, 330, 200, 350, "Data Analyst at Tech Corp, 2020-Present", 5, 0),
    ]
    
    formatted_text = _extract_and_format_sections(blocks)
    
    # Verify that section markers exist and text is neatly placed
    assert "=== SECTION: SKILLS ===" in formatted_text
    assert "=== SECTION: SUMMARY ===" in formatted_text
    assert "=== SECTION: EXPERIENCE ===" in formatted_text
    
    # Section order is mapped cleanly
    assert "Python, SQL, AWS" in formatted_text
    assert "Experienced data analyst seeking role." in formatted_text
    assert "Data Analyst at Tech Corp, 2020-Present" in formatted_text


def test_date_leakage_prevention():
    """Verify that education dates (e.g. Stanford 2018-2022) do not leak into professional experience calculations."""
    text = """
=== SECTION: SUMMARY ===
Motivated software engineer with cloud computing background.

=== SECTION: EDUCATION ===
Stanford University
BS Computer Science | 2018 - 2022

=== SECTION: EXPERIENCE ===
Junior Developer at Google
2022 - Present
Developed REST APIs using FastAPI and Python.
"""
    
    experience = heuristic_extract_experience(text)
    
    # The 2018-2022 education dates must NOT leak. Only 2022-Present should be extracted.
    assert len(experience) == 1
    assert experience[0]["duration"] == "2022 - Present"
    assert experience[0]["role"] == "Software Engineer"


def test_resume_structure_scoring_high_quality():
    """Verify structure scoring for a premium, highly formatted multi-section resume."""
    text = """
=== SECTION: SUMMARY ===
Professional overview.
=== SECTION: SKILLS ===
Python, SQL, Java.
=== SECTION: EXPERIENCE ===
Software Engineer, 2020-Present.
=== SECTION: PROJECTS ===
Portfolio project with Docker.
=== SECTION: EDUCATION ===
BS in CS, 2016-2020.
=== SECTION: CERTIFICATIONS ===
AWS Solutions Architect.

<!-- columns: 2 -->
"""
    score_data = calculate_resume_structure_score(text)
    
    assert score_data["overall_structure_score"] >= 80.0
    assert score_data["metrics"]["section_count"] == 6
    assert score_data["metrics"]["timeline_quality"] == 1.0
    assert len(score_data["warnings"]) == 0


def test_resume_structure_scoring_low_quality():
    """Verify structure scoring and low-confidence warning triggers for messy or short resumes."""
    # Messy, extremely short resume with missing sections
    text = "Short text with no sections and no dates."
    
    score_data = calculate_resume_structure_score(text)
    
    assert score_data["overall_structure_score"] < 65.0
    assert "Resume layout quality is low. Results may be affected." in score_data["warnings"]


def test_unified_scoring_pipeline_integration():
    """Verify that structure scores and warnings are integrated cleanly in the unified scoring pipeline."""
    resume_text = """
=== SECTION: SUMMARY ===
Qualified specialist.
=== SECTION: SKILLS ===
Python, SQL.
=== SECTION: EXPERIENCE ===
Data Analyst, 2021-Present.
"""
    jd = "Data analyst with Python and SQL skill sets."
    
    results = resume_scoring_pipeline(resume_text, jd)
    
    assert "overall_structure_score" in results
    assert "warnings" in results
    assert isinstance(results["overall_structure_score"], float)
    assert isinstance(results["warnings"], list)
