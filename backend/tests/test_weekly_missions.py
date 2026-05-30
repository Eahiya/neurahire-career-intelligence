# backend/tests/test_weekly_missions.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import CareerGoal, CareerMission

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean mission testing."""
    email = f"mission_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Mission User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_missions_auth_required():
    """Verify unauthorized mission fetching is rejected."""
    response = client.get("/api/profile/missions")
    assert response.status_code == 401

def test_missions_new_user_baseline(random_user):
    """Verify a completely new user gets the baseline weekly missions populated on first fetch."""
    response = client.get(
        "/api/profile/missions",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    missions = res_data["missions"]
    assert len(missions) == 3
    # Check baseline topics are included
    titles = [m["title"] for m in missions]
    assert any("resume" in t.lower() for t in titles)
    assert any("goal" in t.lower() for t in titles)

def test_missions_goal_user_custom(random_user):
    """Verify custom missions are generated when a user defines goals or profile criteria."""
    # 1. Manually insert a goal for the user in the database
    db = SessionLocal()
    try:
        # Delete prior base missions to trigger fresh generation
        db.query(CareerMission).filter(CareerMission.user_id == random_user["user_id"]).delete()
        
        goal = CareerGoal(
            user_id=random_user["user_id"],
            target_role="AI Engineer Specialization",
            target_score=90.0,
            current_score=70.0,
            status="On Track"
        )
        db.add(goal)
        db.commit()
    finally:
        db.close()

    # 2. Query endpoint, which triggers custom generation
    response = client.get(
        "/api/profile/missions",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    missions = res_data["missions"]
    assert len(missions) == 3
    
    titles = [m["title"] for m in missions]
    # Check that it generated goal-aligned mock practice missions
    assert any("AI Engineer Specialization" in t for t in titles)

def test_mission_completion_updates(random_user):
    """Verify a user can mark a specific weekly mission completed successfully."""
    # 1. Fetch missions to get an active one
    response = client.get(
        "/api/profile/missions",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    missions = response.json()["missions"]
    active_m = missions[0]
    assert active_m["completed"] is False

    # 2. Patch complete
    complete_res = client.patch(
        f"/api/profile/missions/{active_m['id']}/complete",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert complete_res.status_code == 200
    comp_data = complete_res.json()
    assert comp_data["status"] == "success"
    assert comp_data["mission"]["completed"] is True
    assert comp_data["mission"]["completed_at"] is not None

    # 3. Re-fetch and check persistent state in standard query
    refetch_res = client.get(
        "/api/profile/missions",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    refetch_missions = refetch_res.json()["missions"]
    matched_m = [m for m in refetch_missions if m["id"] == active_m["id"]][0]
    assert matched_m["completed"] is True
