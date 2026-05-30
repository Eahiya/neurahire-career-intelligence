# backend/tests/test_achievements.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import AnalysisHistory, CandidateProfile, CareerGoal, CareerAchievement

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean achievement testing."""
    email = f"ach_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Achievement User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_achievements_auth_required():
    """Verify unauthorized achievement fetching is rejected."""
    response = client.get("/api/profile/achievements")
    assert response.status_code == 401

def test_achievements_new_user_baseline(random_user):
    """Verify a completely new user has 0 achievements by default."""
    response = client.get(
        "/api/profile/achievements",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert len(res_data["achievements"]) == 0

def test_achievements_first_upload_unlock(random_user):
    """Verify uploading a resume triggers 'Launch Sequence Initiated' achievement."""
    db = SessionLocal()
    try:
        # Add a mock analysis history
        history = AnalysisHistory(
            user_id=random_user["user_id"],
            resume_name="SuperResume.pdf",
            ats_score=72.0,
            final_score=72.0
        )
        db.add(history)
        db.commit()
    finally:
        db.close()

    # Query achievement endpoint to trigger automatic evaluation
    response = client.get(
        "/api/profile/achievements",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    achievements = res_data["achievements"]
    
    # New user now has their first upload achievement
    assert len(achievements) == 1
    assert achievements[0]["type"] == "first_upload"
    assert achievements[0]["title"] == "Launch Sequence Initiated"
    assert achievements[0]["rarity"] == "Common"
    assert achievements[0]["badge_icon"] == "rocket"

def test_achievements_multiple_unlocks_and_duplicates(random_user):
    """Verify multiple qualified achievements unlock, and duplicate triggers are prevented."""
    db = SessionLocal()
    try:
        # 1. Add SQL skill to CandidateProfile to trigger "sql_added"
        profile = CandidateProfile(
            user_id=random_user["user_id"],
            skills_summary=["Python", "SQL", "FastAPI"]
        )
        db.add(profile)

        # 2. Add an elite score goal to trigger "smart_match_80"
        goal = CareerGoal(
            user_id=random_user["user_id"],
            target_role="Principal Data Scientist",
            target_score=85.0,
            current_score=83.0,
            status="On Track"
        )
        db.add(goal)
        db.commit()
    finally:
        db.close()

    # Fetch achievements
    response = client.get(
        "/api/profile/achievements",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    achievements = response.json()["achievements"]
    
    # Should have "first_upload", "sql_added", "smart_match_80" (and possibly "streak_10" because we mock it easily)
    types = [a["type"] for a in achievements]
    assert "first_upload" in types
    assert "sql_added" in types
    assert "smart_match_80" in types

    # Now verify that subsequent requests do not duplicate the achievements in the database
    db = SessionLocal()
    try:
        count = db.query(CareerAchievement).filter(
            CareerAchievement.user_id == random_user["user_id"],
            CareerAchievement.type == "sql_added"
        ).count()
        assert count == 1
    finally:
        db.close()

    # Call endpoint again
    response_again = client.get(
        "/api/profile/achievements",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    achievements_again = response_again.json()["achievements"]
    assert len(achievements_again) == len(achievements)
