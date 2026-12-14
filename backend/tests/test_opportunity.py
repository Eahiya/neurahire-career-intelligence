# backend/tests/test_opportunity.py
"""
Opportunities come from a live job-search provider (JSearch), never mock
data. These tests swap the provider for a deterministic fake
(see conftest.fake_job_search) and check how the user's profile drives the
search, plus the not-configured and provider-error paths.
"""
import uuid

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.database import SessionLocal
from app.db.models import CareerGoal, CandidateProfile
from app.services.job_discovery_service import JobSearchError

client = TestClient(app)


@pytest.fixture
def random_user():
    """A fresh registered user per test, so profile state never leaks between tests."""
    email = f"opp_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Opportunity User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}


def _get(user, params=None):
    return client.get(
        "/api/opportunities",
        params=params or {},
        headers={"Authorization": f"Bearer {user['token']}"},
    )


def test_opportunities_auth_required():
    response = client.get("/api/opportunities")
    assert response.status_code == 401


def test_opportunities_empty_profile_prompts_for_target(random_user, fake_job_search):
    """With no goals, targets or history there is nothing to search: no calls, a helpful message."""
    response = _get(random_user)
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "success"
    assert body["configured"] is True
    assert body["opportunities"] == []
    assert body["message"]
    assert fake_job_search == []


def test_opportunities_use_profile_target_role(random_user, fake_job_search):
    """Any target role, even an unusual one, is searched as-is."""
    db = SessionLocal()
    try:
        db.add(CandidateProfile(
            user_id=random_user["user_id"],
            target_roles=["Quantum Computing Ethicist"],
            skills_summary={},
        ))
        db.commit()
    finally:
        db.close()

    response = _get(random_user)
    assert response.status_code == 200
    opps = response.json()["opportunities"]
    assert fake_job_search == ["Quantum Computing Ethicist"]
    assert len(opps) > 0
    assert all("Quantum Computing Ethicist" in o["title"] for o in opps)


def test_opportunities_multiple_goals(random_user, fake_job_search):
    """Every goal role is searched; results are de-duplicated and sorted by match score."""
    db = SessionLocal()
    try:
        db.add(CareerGoal(
            user_id=random_user["user_id"],
            target_role="Machine Learning AI Engineer",
            target_score=85.0, current_score=60.0, status="On Track",
        ))
        db.add(CareerGoal(
            user_id=random_user["user_id"],
            target_role="Financial Data Analyst",
            target_score=90.0, current_score=50.0, status="Accelerating",
        ))
        db.commit()
    finally:
        db.close()

    response = _get(random_user)
    assert response.status_code == 200
    opps = response.json()["opportunities"]

    assert set(fake_job_search) == {"Machine Learning AI Engineer", "Financial Data Analyst"}
    titles = [o["title"] for o in opps]
    assert any("Machine Learning AI Engineer" in t for t in titles)
    assert any("Financial Data Analyst" in t for t in titles)
    assert len(titles) == len(set(titles))

    scores = [o["match_score"] for o in opps]
    assert scores == sorted(scores, reverse=True)
    # Goal roles get the direct-goal bonus on top of the neutral skill baseline.
    assert all(10 <= s <= 100 for s in scores)


def test_explicit_query_overrides_profile(random_user, fake_job_search):
    response = _get(random_user, {"query": "Backend Developer"})
    assert response.status_code == 200
    assert fake_job_search == ["Backend Developer"]
    assert len(response.json()["opportunities"]) > 0


def test_opportunities_not_configured(random_user, monkeypatch):
    """Without an API key the endpoint says so honestly instead of inventing listings."""
    monkeypatch.setattr(settings, "OPENWEBNINJA_API_KEY", None)
    response = _get(random_user, {"query": "Backend Developer"})
    assert response.status_code == 200
    body = response.json()
    assert body["configured"] is False
    assert body["opportunities"] == []
    assert "not configured" in body["message"].lower()


def test_opportunities_provider_error_is_surfaced(random_user, monkeypatch):
    def _boom(*args, **kwargs):
        raise JobSearchError("Could not reach the job search provider.")

    monkeypatch.setattr("app.services.opportunity_service.fetch_live_jobs", _boom)
    response = _get(random_user, {"query": "Backend Developer"})
    assert response.status_code == 502
