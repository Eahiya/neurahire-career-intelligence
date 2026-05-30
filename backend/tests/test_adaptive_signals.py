# backend/tests/test_adaptive_signals.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import CareerMission

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean adaptive testing."""
    email = f"adaptive_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Adaptive User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_adaptive_signals_auth_required():
    """Verify unauthorized adaptive fetch is rejected."""
    response = client.get("/api/profile/adaptive-signals")
    assert response.status_code == 401

def test_adaptive_signals_new_user(random_user):
    """Verify fresh user profile default signals."""
    response = client.get(
        "/api/profile/adaptive-signals",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    signals = res_data["adaptive_signals"]
    assert "learning_style" in signals
    # Fresh new users have 0 missions, which defaults to Exploratory Candidate
    assert signals["learning_style"] == "Exploratory Candidate"
    assert "coaching_urgency" in signals

def test_adaptive_signals_high_engagement(random_user):
    """Verify user with high completed mission rate is labeled Fast Executor."""
    db = SessionLocal()
    try:
        # Generate 4 mock missions, complete all 4 (100% rate)
        for i in range(4):
            m = CareerMission(
                user_id=random_user["user_id"],
                title=f"Mock Mission {i}",
                reason="Context",
                impact="Reward",
                difficulty="Easy",
                estimated_time="1 hour",
                completed=True
            )
            db.add(m)
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/api/profile/adaptive-signals",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    signals = response.json()["adaptive_signals"]
    
    assert "Fast Executor" in signals["learning_style"]
    assert signals["coaching_urgency"] == "Accelerating"

def test_adaptive_signals_low_engagement(random_user):
    """Verify user with 0 completed missions out of active ones is labeled Needs Encouragement."""
    db = SessionLocal()
    try:
        # Delete prior missions to start fresh
        db.query(CareerMission).filter(CareerMission.user_id == random_user["user_id"]).delete()
        
        # Add 3 uncompleted missions (0% completion rate)
        for i in range(3):
            m = CareerMission(
                user_id=random_user["user_id"],
                title=f"Mock Active Mission {i}",
                reason="Context",
                impact="Reward",
                difficulty="Medium",
                estimated_time="3 hours",
                completed=False
            )
            db.add(m)
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/api/profile/adaptive-signals",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    signals = response.json()["adaptive_signals"]
    
    assert "Needs Encouragement" in signals["learning_style"]
    assert signals["coaching_urgency"] == "High Encouragement"

def test_adaptive_signals_mixed_patterns(random_user):
    """Verify user with mixed completions receives standard Action-oriented Exploratory."""
    db = SessionLocal()
    try:
        # Delete prior
        db.query(CareerMission).filter(CareerMission.user_id == random_user["user_id"]).delete()
        
        # Add 4 missions: 2 completed, 2 incomplete (50% completion rate)
        for i in range(4):
            m = CareerMission(
                user_id=random_user["user_id"],
                title=f"Mixed Mission {i}",
                reason="Context",
                impact="Reward",
                difficulty="Medium",
                estimated_time="3 hours",
                completed=(i < 2)
            )
            db.add(m)
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/api/profile/adaptive-signals",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    signals = response.json()["adaptive_signals"]
    
    assert "Exploratory" in signals["learning_style"]
    assert signals["coaching_urgency"] == "Stable"
