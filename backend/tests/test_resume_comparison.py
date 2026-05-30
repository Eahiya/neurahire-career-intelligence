# backend/tests/test_resume_comparison.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal, User
from app.db.models import AnalysisHistory, IntelligenceMetadata

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean tests."""
    email = f"user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Test User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_comparison_auth_required():
    """Verify unauthorized requests are rejected."""
    response = client.get("/api/profile/resume-comparison")
    assert response.status_code == 401

def test_comparison_insufficient_data(random_user):
    """Verify clean new users with no uploads get insufficient_data status."""
    response = client.get(
        "/api/profile/resume-comparison",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    assert response.json()["status"] == "insufficient_data"

def test_comparison_single_analysis(random_user):
    """Verify users with exactly 1 upload get single_analysis status."""
    with SessionLocal() as db:
        history = AnalysisHistory(
            user_id=random_user["user_id"],
            resume_name="v1_resume.pdf",
            ats_score=75.0,
            final_score=75.0
        )
        db.add(history)
        db.commit()
        db.refresh(history)

    response = client.get(
        "/api/profile/resume-comparison",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "single_analysis"
    assert "v1_resume.pdf" in res_data["comparison"]["active_name"]

def test_comparison_success_multiple_resumes(random_user):
    """Verify users with multiple resumes receive fully resolved comparisons."""
    with SessionLocal() as db:
        # Create older v1 resume
        h1 = AnalysisHistory(
            user_id=random_user["user_id"],
            resume_name="v1_resume.pdf",
            ats_score=70.0,
            final_score=70.0
        )
        db.add(h1)
        db.commit()
        db.refresh(h1)

        # Create v1 metadata
        m1 = IntelligenceMetadata(
            analysis_id=h1.id,
            semantic_score=0.72,
            insights={
                "matched_skills": ["Python", "SQL"],
                "gaps": ["FastAPI", "Docker"],
                "role_fit": "Junior Data Analyst"
            }
        )
        db.add(m1)

        # Create newer v2 resume
        h2 = AnalysisHistory(
            user_id=random_user["user_id"],
            resume_name="v2_resume.pdf",
            ats_score=85.0,
            final_score=85.0
        )
        db.add(h2)
        db.commit()
        db.refresh(h2)

        # Create v2 metadata (gap FastAPI is now a matched_skill)
        m2 = IntelligenceMetadata(
            analysis_id=h2.id,
            semantic_score=0.84,
            insights={
                "matched_skills": ["Python", "SQL", "FastAPI"],
                "gaps": ["Docker"],
                "role_fit": "Data Analyst"
            }
        )
        db.add(m2)
        db.commit()

    response = client.get(
        "/api/profile/resume-comparison",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    comp = res_data["comparison"]
    assert comp["current_name"] == "v2_resume.pdf"
    assert comp["previous_name"] == "v1_resume.pdf"
    assert comp["current_ats"] == 85.0
    assert comp["previous_ats"] == 70.0
    assert "FastAPI" in comp["added_skills"]
    assert "FastAPI" in comp["resolved_gaps"]
    assert len(comp["improvements"]) > 0

def test_comparison_same_resume(random_user):
    """Verify comparing identical versions returns identical_versions status."""
    with SessionLocal() as db:
        h = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == random_user["user_id"]).first()
        if not h:
            h = AnalysisHistory(user_id=random_user["user_id"], resume_name="v1_resume.pdf", ats_score=75.0, final_score=75.0)
            db.add(h)
            db.commit()
            db.refresh(h)
        h_id = h.id

    response = client.get(
        f"/api/profile/resume-comparison?prev_id={h_id}&curr_id={h_id}",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "identical_versions"
    assert "Select two different resume versions to compare" in res_data["message"]

def test_comparison_division_by_zero(random_user):
    """Verify that old readiness of 0.0 doesn't trigger division by zero error."""
    with SessionLocal() as db:
        # Create zero-ats resume
        h1 = AnalysisHistory(user_id=random_user["user_id"], resume_name="zero_resume.pdf", ats_score=0.0, final_score=0.0)
        db.add(h1)
        db.commit()
        db.refresh(h1)

        m1 = IntelligenceMetadata(analysis_id=h1.id, semantic_score=0.0, insights={})
        db.add(m1)

        # Create target high score resume
        h2 = AnalysisHistory(user_id=random_user["user_id"], resume_name="good_resume.pdf", ats_score=80.0, final_score=80.0)
        db.add(h2)
        db.commit()
        db.refresh(h2)

        m2 = IntelligenceMetadata(analysis_id=h2.id, semantic_score=0.8, insights={})
        db.add(m2)
        db.commit()
        
        h1_id = h1.id
        h2_id = h2.id

    response = client.get(
        f"/api/profile/resume-comparison?prev_id={h1_id}&curr_id={h2_id}",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    # Growth delta should be calculated safely and capped at +100%
    assert res_data["comparison"]["growth_delta"] == 100

def test_comparison_unchanged_ats(random_user):
    """Verify that if ATS score is unchanged, narrative displays 'No significant changes detected'."""
    with SessionLocal() as db:
        h1 = AnalysisHistory(user_id=random_user["user_id"], resume_name="a.pdf", ats_score=88.0, final_score=88.0)
        db.add(h1)
        db.commit()
        db.refresh(h1)
        
        h2 = AnalysisHistory(user_id=random_user["user_id"], resume_name="b.pdf", ats_score=88.0, final_score=88.0)
        db.add(h2)
        db.commit()
        db.refresh(h2)

        m1 = IntelligenceMetadata(analysis_id=h1.id, semantic_score=0.88, insights={"matched_skills": ["A"], "gaps": ["B"], "role_fit": "Engineer"})
        db.add(m1)
        m2 = IntelligenceMetadata(analysis_id=h2.id, semantic_score=0.88, insights={"matched_skills": ["A"], "gaps": ["B"], "role_fit": "Engineer"})
        db.add(m2)
        db.commit()
        
        h1_id = h1.id
        h2_id = h2.id

    response = client.get(
        f"/api/profile/resume-comparison?prev_id={h1_id}&curr_id={h2_id}",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert "No significant changes detected" in res_data["comparison"]["improvements"]

def test_comparison_identical_skills(random_user):
    """Verify that identical skills or weak confidence results in empty resolved gaps."""
    with SessionLocal() as db:
        h1 = AnalysisHistory(user_id=random_user["user_id"], resume_name="c.pdf", ats_score=80.0, final_score=80.0)
        db.add(h1)
        db.commit()
        db.refresh(h1)
        
        h2 = AnalysisHistory(user_id=random_user["user_id"], resume_name="d.pdf", ats_score=85.0, final_score=85.0)
        db.add(h2)
        db.commit()
        db.refresh(h2)

        # Same skills
        m1 = IntelligenceMetadata(analysis_id=h1.id, semantic_score=0.80, insights={"matched_skills": ["A"], "gaps": ["B"]})
        db.add(m1)
        m2 = IntelligenceMetadata(analysis_id=h2.id, semantic_score=0.85, insights={"matched_skills": ["A"], "gaps": ["B"]})
        db.add(m2)
        db.commit()
        
        h1_id = h1.id
        h2_id = h2.id

    response = client.get(
        f"/api/profile/resume-comparison?prev_id={h1_id}&curr_id={h2_id}",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert res_data["comparison"]["resolved_gaps"] == []
