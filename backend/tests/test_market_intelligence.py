# backend/tests/test_market_intelligence.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.services.market_intelligence_service import DEFAULT_FALLBACK
from app.database import SessionLocal
from app.db.models import CandidateProfile

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean market intelligence testing."""
    email = f"market_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Market User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_market_intel_auth_required():
    """Verify unauthorized market intelligence fetching is rejected."""
    response = client.get("/api/profile/market-intelligence")
    assert response.status_code == 401

def test_market_intel_empty_profile(random_user):
    """Verify fresh users with empty profile receive the default fallback dataset gracefully."""
    response = client.get(
        "/api/profile/market-intelligence",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    intel = res_data["market_intelligence"]
    assert intel["target_role"] == "General Software Engineering"
    assert "demand_signal" in intel
    assert "opportunity_score" in intel
    assert len(intel["trending_skills"]) > 0

def test_market_intel_unknown_role(random_user):
    """Verify users with non-matching/unknown target roles fall back gracefully."""
    db = SessionLocal()
    try:
        profile = CandidateProfile(
            user_id=random_user["user_id"],
            target_roles=["Quantum Computing Quantum Architect"],
            skills_summary=[]
        )
        db.add(profile)
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/api/profile/market-intelligence",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    intel = res_data["market_intelligence"]
    
    assert intel["target_role"] == "Quantum Computing Quantum Architect"
    assert "opportunity_score" in intel
    # Unknown role falls back to the curated default snapshot (which carries
    # no fabricated growth percentages).
    assert intel["demand_signal"] == DEFAULT_FALLBACK["demand_signal"]
    assert "%" not in intel["demand_signal"]

def test_market_intel_multiple_target_roles(random_user):
    """Verify matching works seamlessly for users listing multiple target roles."""
    db = SessionLocal()
    try:
        profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == random_user["user_id"]).first()
        # Set multiple target roles, AI Engineer is primary/first
        profile.target_roles = ["AI Engineer Specialization", "Data Analyst Tracker"]
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/api/profile/market-intelligence",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    intel = res_data["market_intelligence"]
    
    assert "AI Engineer" in intel["target_role"]
    assert "LLMs" in intel["trending_skills"] or "LLMs" in intel["emerging_technologies"]
    assert "RAG" in intel["trending_skills"] or "RAG" in intel["emerging_technologies"]
