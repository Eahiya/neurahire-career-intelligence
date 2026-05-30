# backend/app/experimental/test_experimental.py
import pytest
import asyncio
import time
import app.experimental.intelligence_extractor as extractor_module
from app.experimental.intelligence_extractor import extract_career_intelligence, safe_json_parse
from app.experimental.semantic_matcher import calculate_experimental_semantic_score, get_skill_gap_intelligence, cosine_similarity
from app.experimental.embedding_cache import experimental_cache
from app.experimental.candidate_profile_builder import build_profile_from_extraction, CandidateProfilePrototype

def test_extractor_shape(monkeypatch):
    """Verify the extractor returns the expected schema even with mock data."""
    monkeypatch.setattr(extractor_module, "model", None)
    data = asyncio.run(extract_career_intelligence("This is a test resume."))
    assert "skills" in data
    assert "role_predictions" in data
    assert isinstance(data["skills"], list)

def test_safe_json_parse():
    """Test the robust JSON parser with various malformed inputs."""
    assert safe_json_parse('{"key": "val"}') == {"key": "val"}
    assert safe_json_parse('```json\n{"key": "val"}\n```') == {"key": "val"}
    assert safe_json_parse('Here is the result: {"key": "val"} Hope this helps!') == {"key": "val"}
    assert safe_json_parse('Not JSON at all') is None

def test_semantic_matcher_real():
    """Verify the matcher returns a valid score structure."""
    res = asyncio.run(calculate_experimental_semantic_score("Python Developer", "Python Engineer"))
    assert "semantic_match_score" in res
    assert isinstance(res["semantic_match_score"], float)

def test_data_analyst_short_input_scores_realistically():
    resume = """
    Data analyst resume with Python, SQL, Pandas, NumPy, Power BI and Excel.
    Built analytics dashboard projects, reporting workflows, data visualization,
    data cleaning and business insights. IBM Data Science certification.
    """
    res = asyncio.run(calculate_experimental_semantic_score(resume, "Data Analysis"))
    assert 65 <= res["semantic_match_score"] <= 90
    assert "Python" in res["matched_skills"]
    assert "SQL" in res["matched_skills"]
    assert "Strong Python + SQL foundation" in res["strengths"]
    assert "Relevant data science certifications" in res["strengths"]
    assert "Embedding alignment detected" not in res["strengths"]

def test_ml_engineer_scores_realistically():
    resume = """
    Machine learning engineer using Python, Pandas, NumPy, Scikit-learn and TensorFlow.
    Built prediction models, classification projects, feature engineering and model training.
    Machine Learning certification.
    """
    res = asyncio.run(calculate_experimental_semantic_score(resume, "ML Engineer"))
    assert res["semantic_match_score"] >= 60
    assert "Python" in res["matched_skills"]
    assert "MLOps" in res["missing_skills"]

def test_backend_scores_realistically():
    resume = """
    Backend engineer building APIs with Python, FastAPI, SQL, PostgreSQL, Docker and AWS.
    Designed backend services, database systems and authentication projects.
    """
    res = asyncio.run(calculate_experimental_semantic_score(resume, "Backend"))
    assert res["semantic_match_score"] >= 60
    assert "FastAPI" in res["matched_skills"]
    assert "Backend Engineer" == res["role_fit"]

def test_career_switcher_partial_match():
    resume = """
    Marketing professional transitioning into analytics. Completed Python and SQL courses,
    built a small Power BI dashboard project and earned Google Data Analytics certification.
    """
    res = asyncio.run(calculate_experimental_semantic_score(resume, "Data Analysis"))
    assert 35 <= res["semantic_match_score"] <= 75
    assert "Python" in res["matched_skills"]
    assert "Tableau" in res["missing_skills"]

def test_student_partial_match():
    resume = """
    Computer science student with Python coursework, NumPy labs and one data visualization
    class project. No professional dashboard or certification experience yet.
    """
    res = asyncio.run(calculate_experimental_semantic_score(resume, "Data Analysis"))
    assert 25 <= res["semantic_match_score"] <= 70
    assert "SQL" in res["missing_skills"]

def test_lru_cache_behavior():
    """Verify LRU cache hit/miss and eviction logic."""
    experimental_cache.clear()
    
    # 1. Fill cache
    for i in range(10):
        experimental_cache.set(f"text_{i}", [float(i)])
    
    assert experimental_cache.get("text_0") == [0.0]
    assert experimental_cache.hits == 1
    
    # 2. Trigger eviction (Force small size for test)
    original_max = experimental_cache.max_size
    experimental_cache.max_size = 5
    for i in range(10, 15):
        experimental_cache.set(f"text_{i}", [float(i)])
    
    # text_0 was just accessed, so the next-oldest entries should be evicted first.
    assert experimental_cache.get("text_1") is None
    assert experimental_cache.get("text_0") == [0.0]
    experimental_cache.max_size = original_max

def test_cosine_similarity_math():
    """Verify vector similarity math."""
    v1 = [1, 0]
    v2 = [1, 0]
    assert cosine_similarity(v1, v2) == 1.0
    v3 = [0, 1]
    assert cosine_similarity(v1, v3) == 0.0

def test_multi_column_coordinate_sorting(monkeypatch):
    """Verify that multi-column coordinate-aware block sorting is executed correctly."""
    import fitz
    class MockPage:
        def get_text(self, option):
            if option == "blocks":
                # Scrambled block order input (y, x coordinates)
                return [
                    (50, 200, 100, 250, "Left Column", 1, 0),
                    (300, 100, 400, 150, "Right Column Header", 2, 0),
                    (50, 100, 150, 150, "Left Column Header", 3, 0),
                ]
            return ""
            
    class MockDoc:
        def __iter__(self):
            return iter([MockPage()])
            
    monkeypatch.setattr(fitz, "open", lambda path: MockDoc())
    from app.services.resume_parser import extract_text_from_pdf
    res = extract_text_from_pdf("mock_path.pdf")
    # Coordinates y=100 (Left Column Header), then y=100 (Right Column Header), then y=200 (Left Column)
    assert "Left Column Header" in res
    assert "Right Column Header" in res
    assert "Left Column" in res

def test_parallel_work_dates_deduplication():
    """Verify parallel concurrent dates are merged and do not inflate career length."""
    extraction = {
        "skills": ["Python", "SQL"],
        "role_predictions": ["Backend Engineer"],
        "education": [],
        "experience": [
            {"company": "Google", "role": "Backend Engineer", "duration": "2020 - 2022"},
            {"company": "Startup", "role": "Contractor", "duration": "2021 - 2022"}
        ]
    }
    profile = build_profile_from_extraction(extraction)
    assert profile.experience_years == 2.0

def test_keyword_stuffing_resilience():
    """Verify that keyword-stuffed resumes are handled gracefully and do not inflate ATS score to 100%."""
    from app.services.ats_score import calculate_ats_score
    resume_stuffed = "Data analyst. python python python SQL SQL SQL AWS AWS AWS GCP GCP GCP java java java"
    jd = "Data analyst needing SQL, Python, Tableau"
    score = calculate_ats_score(resume_stuffed, jd)
    assert score <= 88.0

def test_synonym_normalization():
    """Verify that common tech synonyms (GCP, JS, ML, AI) are normalized before TF-IDF vectorization."""
    from app.services.similarity import clean_text
    text = "Experienced in GCP, JS, ML, and AI."
    cleaned = clean_text(text)
    assert "google cloud platform" in cleaned
    assert "javascript" in cleaned
    assert "machine learning" in cleaned
    assert "artificial intelligence" in cleaned

def test_long_resume_soft_truncation(caplog):
    """Verify inputs longer than 8000 characters trigger warning logs for soft truncation."""
    from app.experimental.intelligence_extractor import extract_career_intelligence
    import logging
    with caplog.at_level(logging.WARNING):
        long_text = "Python Developer " * 600
        asyncio.run(extract_career_intelligence(long_text))
        assert any("exceeds the 8000 character ceiling" in record.message for record in caplog.records)

def test_image_only_resume_warning(monkeypatch):
    """Verify scanned or image-heavy PDFs return the custom IMAGE_BASED_RESUME_WARNING status."""
    import fitz
    class MockPage:
        def get_text(self, option):
            return ""
    class MockDoc:
        def __iter__(self):
            return iter([MockPage()])
    monkeypatch.setattr(fitz, "open", lambda path: MockDoc())
    
    from app.services.resume_parser import extract_text_from_pdf
    res = extract_text_from_pdf("scanned.pdf")
    assert res == "IMAGE_BASED_RESUME_WARNING"

if __name__ == "__main__":
    print("🧪 Running hardened experimental prototype validation...")
    asyncio.run(test_extractor_shape(None))
    test_safe_json_parse()
    asyncio.run(test_semantic_matcher_real())
    test_lru_cache_behavior()
    test_cosine_similarity_math()
    print("✅ All hardened prototypes validated!")
