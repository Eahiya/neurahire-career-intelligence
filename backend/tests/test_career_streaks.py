# backend/tests/test_career_streaks.py
import pytest
import uuid
from datetime import datetime, timezone, timedelta
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import CareerStreak, CareerAchievement

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean streak testing."""
    email = f"streak_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Streak User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_streaks_auth_required():
    """Verify unauthorized streak fetching is rejected."""
    response = client.get("/api/profile/streak")
    assert response.status_code == 401

def test_streaks_new_user_baseline(random_user):
    """Verify a completely new user gets a clean 0-streak baseline."""
    response = client.get(
        "/api/profile/streak",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    streak = res_data["streak"]
    assert streak["current_streak"] == 0
    assert streak["longest_streak"] == 0
    assert streak["last_activity"] is None
    assert streak["activity_type"] is None
    assert streak["milestones"] == []
    assert streak["upcoming_milestone"] == 3

def test_streak_activity_increment(random_user):
    """Verify recording an activity initializes a streak to 1."""
    response = client.post(
        "/api/profile/streak/activity",
        json={"activity_type": "profile_progress"},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    streak = res_data["streak"]
    assert streak["current_streak"] == 1
    assert streak["longest_streak"] == 1
    assert streak["activity_type"] == "profile_progress"
    assert streak["last_activity"] is not None

def test_streak_consecutive_days(random_user):
    """Verify that performing an activity on the next calendar day increments the streak."""
    db = SessionLocal()
    try:
        # Manually shift last_activity to yesterday to simulate a consecutive day activity
        streak_rec = db.query(CareerStreak).filter(CareerStreak.user_id == random_user["user_id"]).first()
        assert streak_rec is not None
        
        yesterday = datetime.now(timezone.utc) - timedelta(days=1)
        streak_rec.last_activity = yesterday
        db.commit()
    finally:
        db.close()

    # Now post another activity, which should increment current_streak to 2
    response = client.post(
        "/api/profile/streak/activity",
        json={"activity_type": "mission_complete"},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    
    streak = res_data["streak"]
    assert streak["current_streak"] == 2
    assert streak["longest_streak"] == 2
    assert streak["activity_type"] == "mission_complete"

def test_streak_broken_days(random_user):
    """Verify that performing an activity after a gap (> 1 day) resets the streak to 1."""
    db = SessionLocal()
    try:
        # Manually shift last_activity to 2 days ago to simulate a broken streak
        streak_rec = db.query(CareerStreak).filter(CareerStreak.user_id == random_user["user_id"]).first()
        assert streak_rec is not None
        
        two_days_ago = datetime.now(timezone.utc) - timedelta(days=2)
        streak_rec.last_activity = two_days_ago
        db.commit()
    finally:
        db.close()

    # Now post another activity, which should reset current_streak to 1
    response = client.post(
        "/api/profile/streak/activity",
        json={"activity_type": "goal_update"},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    
    streak = res_data["streak"]
    assert streak["current_streak"] == 1
    assert streak["longest_streak"] == 2  # Longest streak should remain preserved!
    assert streak["activity_type"] == "goal_update"

def test_streak_milestones_and_achievements(random_user):
    """Verify that hitting a 3-day streak unlocks milestones and achievement badges."""
    db = SessionLocal()
    try:
        # Manually advance the streak record to 2 days yesterday
        streak_rec = db.query(CareerStreak).filter(CareerStreak.user_id == random_user["user_id"]).first()
        assert streak_rec is not None
        
        streak_rec.current_streak = 2
        streak_rec.longest_streak = 2
        streak_rec.last_activity = datetime.now(timezone.utc) - timedelta(days=1)
        db.commit()
    finally:
        db.close()

    # Post an activity, hitting a 3-day streak!
    response = client.post(
        "/api/profile/streak/activity",
        json={"activity_type": "achievement_unlock"},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    
    streak = res_data["streak"]
    assert streak["current_streak"] == 3
    assert 3 in streak["milestones"]
    
    # Check if they unlocked the Consistency Catalyst achievement badge
    db = SessionLocal()
    try:
        ach = db.query(CareerAchievement).filter(
            CareerAchievement.user_id == random_user["user_id"],
            CareerAchievement.type == "streak_3"
        ).first()
        assert ach is not None
        assert ach.title == "Consistency Catalyst"
        assert ach.rarity == "Common"
    finally:
        db.close()
