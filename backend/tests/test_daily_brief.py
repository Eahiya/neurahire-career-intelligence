# backend/tests/test_daily_brief.py
import pytest
import uuid
from datetime import datetime, timezone, timedelta
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import CareerGoal, CareerMission, AnalysisHistory, IntelligenceMetadata, CareerStreak, CareerInsight

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean daily brief testing."""
    email = f"brief_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Brief User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_daily_brief_auth_required():
    """Verify unauthorized daily brief fetching is rejected."""
    response = client.get("/api/profile/daily-brief")
    assert response.status_code == 401

def test_daily_brief_new_user(random_user):
    """Verify a completely new user gets a clean onboarding daily brief."""
    response = client.get(
        "/api/profile/daily-brief",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    brief = res_data["daily_brief"]
    assert "Brief" in brief["greeting"]
    assert "Awaiting first resume upload" in brief["career_momentum"]
    assert "Specify your target role" in brief["current_focus"]
    assert "trending skills" in brief["biggest_opportunity"]
    assert "Upload your initial resume" in brief["next_action"]
    assert brief["current_streak"] == 0
    assert brief["has_activity"] is False

def test_daily_brief_local_time_greetings(random_user):
    """Verify greetings adapt correctly to provided local time values."""
    # Morning: 9 AM
    res_morning = client.get(
        "/api/profile/daily-brief?local_time=2026-05-17T09:30:00+05:30",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    ).json()
    assert "Good morning" in res_morning["daily_brief"]["greeting"]

    # Afternoon: 2 PM
    res_afternoon = client.get(
        "/api/profile/daily-brief?local_time=2026-05-17T14:30:00+05:30",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    ).json()
    assert "Good afternoon" in res_afternoon["daily_brief"]["greeting"]

    # Evening: 7 PM
    res_evening = client.get(
        "/api/profile/daily-brief?local_time=2026-05-17T19:30:00+05:30",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    ).json()
    assert "Good evening" in res_evening["daily_brief"]["greeting"]

def test_daily_brief_multiple_goals(random_user):
    """Verify focusing priority handles multiple active career goals."""
    # Create two goals
    client.post(
        "/api/profile/goals",
        json={"target_role": "AI Engineer", "target_score": 90.0},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    client.post(
        "/api/profile/goals",
        json={"target_role": "Backend Architect", "target_score": 95.0},
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )

    response = client.get(
        "/api/profile/daily-brief",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    brief = res_data["daily_brief"]
    # Focus should prefer the first goal's details
    assert "AI Engineer" in brief["current_focus"]
    assert "90" in brief["current_focus"]

def test_daily_brief_high_activity(random_user):
    """Verify that daily briefs adapt dynamically in high-activity states."""
    db = SessionLocal()
    try:
        # Create a historical analysis record showing positive delta
        h = AnalysisHistory(
            user_id=random_user["user_id"],
            resume_name="SuperResume.pdf",
            ats_score=82.0,
            score_delta=4.5,
            created_at=datetime.now(timezone.utc)
        )
        db.add(h)
        db.commit()
        db.refresh(h)

        # Add intelligence gaps matching market
        intel = IntelligenceMetadata(
            analysis_id=h.id,
            semantic_score=80.0,
            insights={"matched_skills": ["Python", "SQL"], "gaps": ["Docker"], "role_fit": "AI Engineer"}
        )
        db.add(intel)

        # Create active weekly missions
        m1 = CareerMission(
            user_id=random_user["user_id"],
            title="Integrate Docker Containerization",
            reason="Market alignment gaps",
            impact="Deployable architectures",
            difficulty="Medium",
            estimated_time="3 hours",
            mission_score=85,
            completed=False
        )
        m2 = CareerMission(
            user_id=random_user["user_id"],
            title="Complete Basic Git Practice",
            reason="Core skill",
            impact="Version control baseline",
            difficulty="Easy",
            estimated_time="1 hour",
            mission_score=40,
            completed=False
        )
        db.add(m1)
        db.add(m2)

        # Setup streak details
        streak = db.query(CareerStreak).filter(CareerStreak.user_id == random_user["user_id"]).first()
        if not streak:
            streak = CareerStreak(user_id=random_user["user_id"])
            db.add(streak)
        streak.current_streak = 3
        streak.longest_streak = 3
        streak.last_activity = datetime.now(timezone.utc)

        # Setup an urgent unread high insight alert
        alert = CareerInsight(
            user_id=random_user["user_id"],
            type="readiness",
            title="Goal Gaps Warning",
            message="Your resume compatibility is lagging behind market averages in SQL.",
            priority="high",
            read=False
        )
        db.add(alert)

        db.commit()
    finally:
        db.close()

    # Query Brief!
    response = client.get(
        "/api/profile/daily-brief",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    brief = res_data["daily_brief"]
    
    assert brief["has_activity"] is True
    assert "Accelerating" in brief["career_momentum"]
    # Next Action should choose the higher scoring mission (m1 with 85 score)
    assert "Integrate Docker Containerization" in brief["next_action"]
    # Biggest opportunity should highlight Docker gap matching our market intelligence
    assert "Docker" in brief["biggest_opportunity"]
    # Streak details
    assert "3-day streak" in brief["streak_update"]
    # High priority alerts included
    assert len(brief["priority_alerts"]) >= 1
    assert "Goal Gaps Warning" in brief["priority_alerts"][0]["title"]
