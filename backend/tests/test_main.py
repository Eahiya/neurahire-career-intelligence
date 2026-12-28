# backend/tests/test_main.py
import pytest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "🚀 NeuraHire backend is running!"}

def test_health():
    response = client.get("/api/health/")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_register_login():
    reg_data = {
        "name": "Persistence Tester",
        "email": f"persist_{pytest.importorskip('uuid').uuid4()}@example.com",
        "password": "testpassword"
    }
    response = client.post("/api/auth/register", data=reg_data)
    assert response.status_code == 200
    assert "token" in response.json()
    
    login_data = {"email": reg_data["email"], "password": reg_data["password"]}
    response = client.post("/api/auth/login", data=login_data)
    assert response.status_code == 200
    assert "token" in response.json()

def test_analyze_v2_persistence_safe():
    """Verify analysis succeeds and persists even if bridge is active."""
    # Register/Login
    reg_data = {
        "name": "Sidecar Tester",
        "email": f"sidecar_{pytest.importorskip('uuid').uuid4()}@example.com",
        "password": "testpassword"
    }
    client.post("/api/auth/register", data=reg_data)
    login_res = client.post("/api/auth/login", data={"email": reg_data["email"], "password": reg_data["password"]})
    token = login_res.json()["token"]

    # Mock extraction to bypass PDF parsing issues in CI
    with (
        patch("app.routers.analyze_routes.extract_text_from_pdf") as mock_extract,
        patch("app.routers.analyze_routes.async_resume_scoring_pipeline") as mock_pipeline,
        patch("app.routers.analyze_routes.recommend_roles") as mock_roles,
        patch("app.routers.analyze_routes.recruiter_rejection_analysis") as mock_rejection,
        patch("app.routers.analyze_routes.role_mismatch_analysis") as mock_role_mismatch,
        patch("app.routers.analyze_routes.resume_risk_score") as mock_risk,
        patch("app.routers.analyze_routes.get_experimental_semantic_score_safe") as mock_intelligence,
    ):
        mock_extract.return_value = "This is a long enough resume text to pass the validation check for NeuraHire analysis. " * 10
        mock_pipeline.return_value = {
            "ats_score": 82,
            "similarity_score": 70,
            "ai_score": 76,
            "readability_score": 68,
            "tone_scores": {"formal": 40, "confident": 40, "team": 20},
            "matched_skills": ["Python"],
            "missing_skills": ["Docker"],
            "missing_keywords": ["Docker"],
            "suggestions": ["Add Docker evidence."],
            "final_score": 75,
        }
        mock_roles.return_value = (["Software Engineer"], {"Software Engineer": 0.8})
        mock_rejection.return_value = {"risk_level": "low", "reasons": []}
        mock_role_mismatch.return_value = {"status": "aligned"}
        mock_risk.return_value = {"risk": "low"}
        mock_intelligence.return_value = None
        
        files = {"resume": ("test.pdf", b"dummy pdf content", "application/pdf")}
        data = {"job_description": "Software Engineer"}
        headers = {"Authorization": f"Bearer {token}"}
        response = client.post("/api/analyze_v2", files=files, data=data, headers=headers)
        
        assert response.status_code == 200
        assert response.json()["final_score"] == 75  # value from the mocked pipeline
        assert "analysis_id" in response.json()
        mock_pipeline.assert_awaited_once()

def test_analyze_text_auth():
    reg_data = {
        "name": "Analyze Tester",
        "email": f"tester_{pytest.importorskip('uuid').uuid4()}@example.com",
        "password": "testpassword"
    }
    client.post("/api/auth/register", data=reg_data)
    login_res = client.post("/api/auth/login", data={"email": reg_data["email"], "password": reg_data["password"]})
    token = login_res.json()["token"]
    
    payload = {
        "text": "This is a long enough resume text to pass the validation check for NeuraHire analysis.",
        "job_description": "Software Engineer"
    }
    with patch("app.routers.analyze_routes.async_resume_scoring_pipeline") as mock_pipeline:
        mock_pipeline.return_value = {
            "ats_score": 80,
            "similarity_score": 72,
            "ai_score": 74,
            "readability_score": 70,
            "tone_scores": {"formal": 40, "confident": 40, "team": 20},
            "matched_skills": ["Python"],
            "missing_skills": [],
            "missing_keywords": [],
            "suggestions": [],
            "final_score": 74,
        }
        response = client.post("/api/analyze-text", json=payload, headers={"Authorization": f"Bearer {token}"})
        mock_pipeline.assert_awaited_once()
    assert response.status_code == 200
    assert "data" in response.json()
