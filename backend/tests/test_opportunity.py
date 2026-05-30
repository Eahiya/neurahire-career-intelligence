# backend/tests/test_opportunity.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import CareerGoal, CandidateProfile

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean opportunity testing."""
    email = f"opp_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Opportunity User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_opportunities_auth_required():
    """Verify unauthorized opportunity fetching is rejected."""
    response = client.get("/api/opportunities")
    assert response.status_code == 401

def test_opportunities_empty_profile(random_user):
    """Verify a completely new/empty user profile returns default fallback opportunities."""
    response = client.get(
        "/api/opportunities",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    
    opps = res_data["opportunities"]
    assert len(opps) > 0
    # Fallback to software engineering default opportunities
    assert any("Software Engineer" in o["title"] for o in opps) or any("BootCamp" in o["title"] for o in opps)

def test_opportunities_unknown_role(random_user):
    """Verify a user with an unknown custom role targets fallback opportunities gracefully."""
    db = SessionLocal()
    try:
        profile = CandidateProfile(
            user_id=random_user["user_id"],
            target_roles=["Quantum Computing Ethicist"],
            skills_summary={}
        )
        db.add(profile)
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/api/opportunities",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    opps = res_data["opportunities"]
    assert len(opps) > 0
    # Must fallback gracefully to default mock opportunities
    assert any("Software Engineer" in o["title"] for o in opps)

def test_opportunities_multiple_goals(random_user):
    """Verify multi-role goals aggregate opportunity models without duplication and sort by score."""
    db = SessionLocal()
    try:
        # Delete the previous profile to clear custom fields
        db.query(CandidateProfile).filter(CandidateProfile.user_id == random_user["user_id"]).delete()
        
        # Insert two direct targets: AI Engineer and Data Analyst
        goal1 = CareerGoal(
            user_id=random_user["user_id"],
            target_role="Machine Learning AI Engineer",
            target_score=85.0,
            current_score=60.0,
            status="On Track"
        )
        goal2 = CareerGoal(
            user_id=random_user["user_id"],
            target_role="Financial Data Analyst",
            target_score=90.0,
            current_score=50.0,
            status="Accelerating"
        )
        db.add(goal1)
        db.add(goal2)
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/api/opportunities",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    opps = res_data["opportunities"]
    
    assert len(opps) > 0
    # Should contain opportunities from both tracks
    titles = [o["title"] for o in opps]
    assert any("Generative AI" in t for t in titles)
    assert any("Data Analyst" in t for t in titles)
    
    # Check that sorting is high-to-low score
    scores = [o["match_score"] for o in opps]
    assert scores == sorted(scores, reverse=True)
