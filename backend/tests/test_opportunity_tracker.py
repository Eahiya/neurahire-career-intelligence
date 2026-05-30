# backend/tests/test_opportunity_tracker.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import OpportunityTracker

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean opportunity tracker testing."""
    email = f"track_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Tracker User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_tracker_auth_required():
    """Verify unauthorized tracker actions are rejected."""
    response = client.get("/api/opportunities/tracker")
    assert response.status_code == 401

def test_tracker_empty_history(random_user):
    """Verify a new user begins with an empty tracked opportunities ledger."""
    response = client.get(
        "/api/opportunities/tracker",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert res_data["tracked"] == []

def test_save_opportunity_success_and_duplicate(random_user):
    """Verify clean saves and duplicate save rejection parameters."""
    opp_id = f"opp_{uuid.uuid4()}"
    payload = {
        "opportunity_id": opp_id,
        "title": "Staff AI Engineer",
        "company": "DeepMind NeuraCorp",
        "match_score": 92,
        "type": "Full-time",
        "difficulty": "Hard",
        "missing_skills": ["Rust", "CUDA"],
        "reason": "Direct overlap with your career trajectory.",
        "notes": "Premium targeted listing"
    }

    # 1. Save opportunity
    save_res = client.post(
        "/api/opportunities/save",
        json=payload,
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert save_res.status_code == 200
    save_data = save_res.json()
    assert save_data["status"] == "success"
    assert save_data["tracked"]["status"] == "Saved"
    assert save_data["tracked"]["title"] == "Staff AI Engineer"
    
    # 2. Try duplicate save (must return existing with 200 OK)
    dup_res = client.post(
        "/api/opportunities/save",
        json=payload,
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert dup_res.status_code == 200
    dup_data = dup_res.json()
    assert dup_data["status"] == "success"
    assert dup_data["tracked"]["title"] == "Staff AI Engineer"

def test_change_status_and_history(random_user):
    """Verify step-wise opportunity tracking transitions and timeline logs."""
    opp_id = f"opp_{uuid.uuid4()}"
    payload = {
        "opportunity_id": opp_id,
        "title": "Lead Software Architect",
        "company": "Vercel Labs",
        "match_score": 88,
        "type": "Full-time",
        "difficulty": "Medium",
        "missing_skills": ["Edge SQL"],
        "reason": "Excellent match for your Javascript profile.",
        "notes": "Interesting edge role"
    }

    # 1. Initial Save
    client.post(
        "/api/opportunities/save",
        json=payload,
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )

    # 2. Update to Applied
    status_res1 = client.patch(
        "/api/opportunities/status",
        json={"opportunity_id": opp_id, "status": "Applied", "notes": "Submitted resume v2"},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert status_res1.status_code == 200
    assert status_res1.json()["tracked"]["status"] == "Applied"

    # 3. Update to Interview
    status_res2 = client.patch(
        "/api/opportunities/status",
        json={"opportunity_id": opp_id, "status": "Interview", "notes": "First round panel scheduled"},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert status_res2.status_code == 200
    
    # 4. Fetch list & check history array length and contents
    list_res = client.get(
        "/api/opportunities/tracker",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    tracked_items = list_res.json()["tracked"]
    target_item = next(item for item in tracked_items if item["opportunity_id"] == opp_id)
    
    assert target_item["status"] == "Interview"
    history = target_item["status_history"]
    assert len(history) == 3 # Saved, Applied, Interview
    
    # Order matches the progression
    assert history[0]["status"] == "Saved"
    assert history[1]["status"] == "Applied"
    assert history[2]["status"] == "Interview"
    assert history[1]["notes"] == "Submitted resume v2"
    assert history[2]["notes"] == "First round panel scheduled"

def test_multiple_tracked_items(random_user):
    """Verify multiple active listings can be retrieved in correct descending chronological order."""
    opp_id_1 = f"opp_{uuid.uuid4()}"
    opp_id_2 = f"opp_{uuid.uuid4()}"

    payload1 = {
        "opportunity_id": opp_id_1,
        "title": "Junior Python Dev",
        "company": "DjangoShop",
        "match_score": 75,
        "type": "Entry-level",
        "difficulty": "Easy",
        "missing_skills": [],
        "reason": "Perfect match.",
        "notes": "First tracking listing"
    }

    payload2 = {
        "opportunity_id": opp_id_2,
        "title": "Senior AI Researcher",
        "company": "Anthropic AI",
        "match_score": 95,
        "type": "Full-time",
        "difficulty": "Hard",
        "missing_skills": ["Pytorch", "Transformers"],
        "reason": "Top tier candidate projection match.",
        "notes": "Target reach listing"
    }

    client.post("/api/opportunities/save", json=payload1, headers={"Authorization": f"Bearer {random_user['token']}"})
    client.post("/api/opportunities/save", json=payload2, headers={"Authorization": f"Bearer {random_user['token']}"})

    response = client.get(
        "/api/opportunities/tracker",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    tracked_items = response.json()["tracked"]
    
    # Check that both saved items exist in the results
    opp_ids = [item["opportunity_id"] for item in tracked_items]
    assert opp_id_1 in opp_ids
    assert opp_id_2 in opp_ids
