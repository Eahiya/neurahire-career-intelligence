# backend/tests/test_career_feedback.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import OpportunityTracker

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean career feedback intelligence testing."""
    email = f"feedback_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Feedback User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_feedback_auth_required():
    """Verify unauthorized intelligence generation is blocked."""
    response = client.get("/api/opportunities/feedback")
    assert response.status_code == 401

def test_feedback_no_applications(random_user):
    """Verify clean system fallbacks for profiles with zero tracked opportunities."""
    response = client.get(
        "/api/opportunities/feedback",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert res_data["metrics"]["total_tracked"] == 0
    assert len(res_data["patterns"]) == 1
    assert "Awaiting Application Signals" in res_data["patterns"][0]["title"]
    assert len(res_data["insights"]["recommendations"]) >= 1

def test_feedback_many_rejections(random_user):
    """Verify detection of repeated target gaps and application yield bottlenecks under rejections."""
    # Register a new user for isolated data
    email = f"reject_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Reject User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    token = login_res["token"]

    opp_1 = {
        "opportunity_id": "opp_rej_1",
        "title": "Data Analyst",
        "company": "FrictionCorp",
        "match_score": 65,
        "type": "Full-time",
        "difficulty": "Medium",
        "missing_skills": ["SQL", "Tableau"],
        "reason": "Basic match.",
        "notes": "Rejected early"
    }

    opp_2 = {
        "opportunity_id": "opp_rej_2",
        "title": "Business Analyst",
        "company": "StallLLC",
        "match_score": 60,
        "type": "Full-time",
        "difficulty": "Easy",
        "missing_skills": ["SQL", "Python"],
        "reason": "Partial match.",
        "notes": "Rejected late"
    }

    client.post("/api/opportunities/save", json=opp_1, headers={"Authorization": f"Bearer {token}"})
    client.post("/api/opportunities/save", json=opp_2, headers={"Authorization": f"Bearer {token}"})

    client.patch("/api/opportunities/status", json={"opportunity_id": "opp_rej_1", "status": "Rejected"}, headers={"Authorization": f"Bearer {token}"})
    client.patch("/api/opportunities/status", json={"opportunity_id": "opp_rej_2", "status": "Rejected"}, headers={"Authorization": f"Bearer {token}"})

    # Fetch feedback
    response = client.get(
        "/api/opportunities/feedback",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    
    assert res_data["metrics"]["rejected_count"] == 2
    assert res_data["metrics"]["interview_conversion_rate"] == 0
    
    # Assert skills bottleneck for SQL is recognized
    bottleneck_patterns = [p for p in res_data["patterns"] if "skills bottleneck" in p["title"].lower()]
    assert len(bottleneck_patterns) >= 1
    assert "sql" in bottleneck_patterns[0]["title"].lower()

def test_feedback_many_offers(random_user):
    """Verify positive conversion tracking and dominance signals under successful offer outcomes."""
    email = f"offer_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Offer User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    token = login_res["token"]

    opp_1 = {
        "opportunity_id": "opp_off_1",
        "title": "Senior AI Architect",
        "company": "GrowthScale AI",
        "match_score": 90,
        "type": "Full-time",
        "difficulty": "Hard",
        "missing_skills": [],
        "reason": "Expert level fit.",
        "notes": "Fast-tracked"
    }

    opp_2 = {
        "opportunity_id": "opp_off_2",
        "title": "Backend Systems Developer",
        "company": "ScaleStack",
        "match_score": 88,
        "type": "Full-time",
        "difficulty": "Hard",
        "missing_skills": [],
        "reason": "Excellent systems alignment.",
        "notes": "Positive match"
    }

    client.post("/api/opportunities/save", json=opp_1, headers={"Authorization": f"Bearer {token}"})
    client.post("/api/opportunities/save", json=opp_2, headers={"Authorization": f"Bearer {token}"})

    client.patch("/api/opportunities/status", json={"opportunity_id": "opp_off_1", "status": "Offer"}, headers={"Authorization": f"Bearer {token}"})
    client.patch("/api/opportunities/status", json={"opportunity_id": "opp_off_2", "status": "Offer"}, headers={"Authorization": f"Bearer {token}"})

    # Fetch feedback
    response = client.get(
        "/api/opportunities/feedback",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    res_data = response.json()

    assert res_data["metrics"]["offer_count"] == 2
    assert res_data["metrics"]["interview_conversion_rate"] == 100
    
    # Assert successful conversion and dominance signs
    accelerating_patterns = [p for p in res_data["patterns"] if "accelerating" in p["title"].lower() or "dominance" in p["title"].lower()]
    assert len(accelerating_patterns) >= 1

def test_feedback_mixed_outcomes(random_user):
    """Verify aggregate calculations under balanced multi-state outcomes (Saved + Applied + Interview)."""
    email = f"mixed_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Mixed User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    token = login_res["token"]

    opp_1 = {
        "opportunity_id": "opp_m_1", "title": "Backend Engineer", "company": "Vercel",
        "match_score": 85, "type": "Full-time", "difficulty": "Medium", "missing_skills": ["Go"], "reason": "Reason 1"
    }
    opp_2 = {
        "opportunity_id": "opp_m_2", "title": "Data Analyst", "company": "Stripe",
        "match_score": 75, "type": "Full-time", "difficulty": "Easy", "missing_skills": ["SQL"], "reason": "Reason 2"
    }
    opp_3 = {
        "opportunity_id": "opp_m_3", "title": "Machine Learning Engineer", "company": "OpenAI",
        "match_score": 92, "type": "Full-time", "difficulty": "Hard", "missing_skills": ["CUDA"], "reason": "Reason 3"
    }

    client.post("/api/opportunities/save", json=opp_1, headers={"Authorization": f"Bearer {token}"})
    client.post("/api/opportunities/save", json=opp_2, headers={"Authorization": f"Bearer {token}"})
    client.post("/api/opportunities/save", json=opp_3, headers={"Authorization": f"Bearer {token}"})

    client.patch("/api/opportunities/status", json={"opportunity_id": "opp_m_1", "status": "Interview"}, headers={"Authorization": f"Bearer {token}"})
    client.patch("/api/opportunities/status", json={"opportunity_id": "opp_m_2", "status": "Rejected"}, headers={"Authorization": f"Bearer {token}"})
    # opp_m_3 remains "Saved"

    response = client.get(
        "/api/opportunities/feedback",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    res_data = response.json()

    assert res_data["metrics"]["total_tracked"] == 3
    assert res_data["metrics"]["saved_count"] == 1
    assert res_data["metrics"]["interview_count"] == 1
    assert res_data["metrics"]["rejected_count"] == 1
    
    # 1 Interview / 2 non-saved = 50% conversion
    assert res_data["metrics"]["interview_conversion_rate"] == 50
