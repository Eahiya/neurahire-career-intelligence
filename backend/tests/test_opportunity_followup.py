# backend/tests/test_opportunity_followup.py
import pytest
import uuid
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import OpportunityTracker

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean follow-up assistant testing."""
    email = f"follow_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Follow User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_followup_auth_required():
    """Verify unauthorized follow-up calculations are rejected."""
    response = client.get("/api/opportunities/followups")
    assert response.status_code == 401

def test_followup_empty_history(random_user):
    """Verify clean fallback metrics for users with zero saved opportunities."""
    response = client.get(
        "/api/opportunities/followups",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert res_data["followups"] == []

def test_followup_fresh_applications(random_user):
    """Verify fresh submissions record low priority urgency metrics."""
    email = f"fresh_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Fresh User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    token = login_res["token"]

    payload = {
        "opportunity_id": "opp_fresh_1",
        "title": "React Engineer",
        "company": "Vercel Labs",
        "match_score": 92,
        "type": "Full-time",
        "difficulty": "Easy",
        "missing_skills": [],
        "reason": "Great fit.",
        "notes": "Saved fresh"
    }

    client.post("/api/opportunities/save", json=payload, headers={"Authorization": f"Bearer {token}"})

    response = client.get(
        "/api/opportunities/followups",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert len(res_data["followups"]) == 1
    item = res_data["followups"][0]
    
    assert item["status"] == "Saved"
    assert item["days_elapsed"] == 0
    assert item["urgency"] == "low"
    assert "sitting idle" in item["insight"].lower()
    assert item["action"] == "Apply now"

def test_followup_inactive_pipeline_and_multiple_stalled(random_user):
    """Verify that multiple stalled applications generate high priority warnings and correct action guidelines."""
    email = f"stalled_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Stalled User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    token = login_res["token"]
    user_id = login_res["user_id"]

    db = SessionLocal()
    try:
        # Create three tracked opportunities with old dates to simulate stalled phases
        now = datetime.now(timezone.utc)
        
        # 1. Saved opportunity (8 days old)
        t1 = OpportunityTracker(
            user_id=user_id,
            opportunity_id="opp_stal_saved",
            status="Saved",
            saved_at=now - timedelta(days=8),
            title="Database Developer",
            company="Oracle",
            match_score=85,
            type="Full-time",
            difficulty="Hard",
            missing_skills=["PL/SQL", "Postgres"],
            reason="Aligned developer target",
            status_history=[
                {"status": "Saved", "changed_at": (now - timedelta(days=8)).isoformat(), "notes": "Saved listing"}
            ]
        )

        # 2. Applied opportunity (15 days old)
        t2 = OpportunityTracker(
            user_id=user_id,
            opportunity_id="opp_stal_applied",
            status="Applied",
            saved_at=now - timedelta(days=15),
            title="Senior Python Architect",
            company="FastAPI Corp",
            match_score=90,
            type="Full-time",
            difficulty="Hard",
            missing_skills=[],
            reason="Lead profile target",
            status_history=[
                {"status": "Saved", "changed_at": (now - timedelta(days=20)).isoformat(), "notes": "Saved"},
                {"status": "Applied", "changed_at": (now - timedelta(days=15)).isoformat(), "notes": "Submitted v2"}
            ]
        )

        # 3. Interview opportunity (12 days old)
        t3 = OpportunityTracker(
            user_id=user_id,
            opportunity_id="opp_stal_interview",
            status="Interview",
            saved_at=now - timedelta(days=12),
            title="AI Systems Architect",
            company="Anthropic",
            match_score=95,
            type="Full-time",
            difficulty="Hard",
            missing_skills=["CUDA"],
            reason="Expert alignment",
            status_history=[
                {"status": "Saved", "changed_at": (now - timedelta(days=15)).isoformat(), "notes": "Saved"},
                {"status": "Interview", "changed_at": (now - timedelta(days=12)).isoformat(), "notes": "First round done"}
            ]
        )

        db.add(t1)
        db.add(t2)
        db.add(t3)
        db.commit()

        # Query follow-ups endpoint
        response = client.get(
            "/api/opportunities/followups",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        res_data = response.json()
        
        # Verify all three elements exist and are marked high priority
        followups = res_data["followups"]
        assert len(followups) == 3
        
        # Check high urgency classification
        for f in followups:
            assert f["urgency"] == "high"
            
        # Verify sorting (oracle has 8 days elapsed, fastAPI has 15, anthropic has 12)
        # Urgency: all high. Secondary sort: days elapsed descending -> FastAPI (15), Anthropic (12), Oracle (8)
        assert followups[0]["opportunity_id"] == "opp_stal_applied"
        assert followups[1]["opportunity_id"] == "opp_stal_interview"
        assert followups[2]["opportunity_id"] == "opp_stal_saved"
        
        # Verify Oracle (stalled saved with missing skills) recommends "Improve skills first"
        assert followups[2]["action"] == "Improve skills first"

    finally:
        db.close()
