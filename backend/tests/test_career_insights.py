# backend/tests/test_career_insights.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import CareerInsight

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean career insights testing."""
    email = f"insight_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Insight User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_insights_auth_required():
    """Verify unauthorized career insight fetching is rejected."""
    response = client.get("/api/profile/insights")
    assert response.status_code == 401

def test_insights_empty_user_generates_welcome(random_user):
    """Verify new users automatically receive welcome proactive coaching alerts."""
    response = client.get(
        "/api/profile/insights",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    # Empty states must be auto-populated with startup coach triggers
    insights = res_data["insights"]
    assert len(insights) >= 1
    
    # Welcome card check
    welcome = next(i for i in insights if i["type"] == "milestone")
    assert welcome["title"] == "Coaching Engine Initialized"
    assert welcome["priority"] == "high"
    assert welcome["read"] is False

def test_insights_mark_read(random_user):
    """Verify marking an insight as read updates status correctly."""
    # Fetch first
    response = client.get(
        "/api/profile/insights",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    insights = response.json()["insights"]
    target_id = insights[0]["id"]

    # PATCH read status
    patch_res = client.patch(
        f"/api/profile/insights/{target_id}/read",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert patch_res.status_code == 200
    updated_insight = patch_res.json()["insight"]
    assert updated_insight["id"] == target_id
    assert updated_insight["read"] is True

    # Re-fetch check
    response2 = client.get(
        "/api/profile/insights",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    re_fetched = next(i for i in response2.json()["insights"] if i["id"] == target_id)
    assert re_fetched["read"] is True

def test_insights_ranking_and_deduplication(random_user):
    """Verify duplicate alerts are merged and ranked strictly by importance score."""
    db = SessionLocal()
    try:
        # Create duplicate low priority skill updates
        ins1 = CareerInsight(
            user_id=random_user["user_id"],
            type="skill_detected",
            title="Python skill detected",
            message="Python was found in your portfolio.",
            priority="low"
        )
        ins2 = CareerInsight(
            user_id=random_user["user_id"],
            type="skill_detected",
            title="FastAPI skill detected",
            message="FastAPI was found in your portfolio.",
            priority="low"
        )
        
        # Create a critical high-priority readiness drop/change (high ranking)
        ins_high = CareerInsight(
            user_id=random_user["user_id"],
            type="readiness",
            title="Target Readiness Changed",
            message="Your readiness dropped behind standard curves.",
            priority="high"
        )

        db.add(ins1)
        db.add(ins2)
        db.add(ins_high)
        db.commit()
    finally:
        db.close()

    # Fetch alerts
    response = client.get(
        "/api/profile/insights",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    insights = response.json()["insights"]

    # 1. Deduplication check: repeated skill detections should group into 'Dynamic Skills Updates Detected'
    skill_aggs = [i for i in insights if "skills updates" in i["title"].lower() or i["type"] == "skill_detected"]
    # Should be merged
    assert len(skill_aggs) == 1
    assert "Python was found" in skill_aggs[0]["message"]
    assert "FastAPI was found" in skill_aggs[0]["message"]

    # 2. Ranking order check: target readiness changes (high priority keyword & type) must be at the very top
    assert insights[0]["type"] == "readiness"
    assert insights[0]["importance_score"] >= insights[-1]["importance_score"]
    
    # 3. Why this matters check
    assert insights[0]["why_this_matters"] is not None
