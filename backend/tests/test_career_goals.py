# backend/tests/test_career_goals.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal, User
from app.db.models import CareerGoal, AnalysisHistory

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean goals testing."""
    email = f"goal_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Goal User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_goals_auth_required():
    """Verify unauthorized goal fetching is rejected."""
    response = client.get("/api/profile/goals")
    assert response.status_code == 401

def test_goals_new_user_empty(random_user):
    """Verify new users with no defined targets get an empty list with success status."""
    response = client.get(
        "/api/profile/goals",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert res_data["goals"] == []

def test_goals_creation_and_health_tracking(random_user, future_deadline):
    """Verify user can create goals and automatically initialize health tracking."""
    # First goal creation
    payload = {
        "target_role": "Senior AI Architect",
        "target_score": 90.0,
        "deadline": future_deadline,
    }
    response = client.post(
        "/api/profile/goals",
        json=payload,
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    goal = res_data["goal"]
    assert goal["target_role"] == "Senior AI Architect"
    assert goal["target_score"] == 90.0
    assert goal["status"] == "On Track"
    assert len(goal["milestones"]) == 3

    # Verify milestone status mappings
    init_milestone = next(m for m in goal["milestones"] if m["title"] == "Initialize Target Setup")
    assert init_milestone["status"] == "Completed"

def test_goals_multiple_goals(random_user):
    """Verify multiple goals are created and listed successfully."""
    payload = {
        "target_role": "Staff Data Engineer",
        "target_score": 88.0,
        "deadline": "2026-09-30"
    }
    client.post(
        "/api/profile/goals",
        json=payload,
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )

    response = client.get(
        "/api/profile/goals",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert len(res_data["goals"]) >= 2


def test_goal_near_deadline_with_low_progress_is_behind():
    """A goal due within 30 days and under 75% complete is flagged as Behind."""
    from datetime import date, timedelta

    email = f"goal_behind_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Behind User", "email": email, "password": "p"})
    token = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()["token"]

    response = client.post(
        "/api/profile/goals",
        json={
            "target_role": "Platform Engineer",
            "target_score": 90.0,
            "deadline": (date.today() + timedelta(days=10)).isoformat(),
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["goal"]["status"] == "Behind"
