# backend/tests/test_closed_beta.py
import pytest
import os
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal, User
from app.db.models import BetaFeedback, AnalysisHistory, OpportunityTracker, CareerGoal

client = TestClient(app)

@pytest.fixture
def unique_beta_user():
    """Generates unique registration data for a beta user."""
    uid = uuid.uuid4()
    return {
        "name": f"Beta User {uid}",
        "email": f"beta_{uid}@neurahire.com",
        "password": "beta_pass_123"
    }

@pytest.fixture
def auth_headers(unique_beta_user):
    # Register/Login
    client.post("/api/auth/register", data=unique_beta_user)
    login_res = client.post("/api/auth/login", data={"email": unique_beta_user["email"], "password": unique_beta_user["password"]})
    token = login_res.json()["token"]
    return {"Authorization": f"Bearer {token}"}

# =====================================================================
# 📝 TEST 1: FEEDBACK SUBMISSION AND AUTOMATED PII SCRUBBING
# =====================================================================
def test_feedback_submission_pii_scrubbing(auth_headers):
    # Construct a feedback message with sensitive email, authorization token, and inline password secret
    sensitive_message = (
        "Hi, I had an issue on the login page. My email is john.doe@gmail.com, "
        "and my token was Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid. "
        "Also my password = my_super_secret_password."
    )
    
    payload = {
        "category": "bug",
        "message": sensitive_message,
        "severity": "high",
        "page": "/login",
        "bug_metadata": {
            "route": "/api/auth/login",
            "browser info": "Chrome 120.0.0",
            "analysis_id": "12345",
            "last action": "clicked submit button",
            "email": "should_be_removed@gmail.com",
            "token": "secret_token_123"
        }
    }

    response = client.post("/api/feedback", json=payload, headers=auth_headers)
    assert response.status_code == 200, response.text
    res_json = response.json()
    assert res_json["status"] == "success"
    feedback_id = res_json["feedback_id"]

    # Verify the persisted database record is perfectly sanitized
    db = SessionLocal()
    try:
        record = db.query(BetaFeedback).filter(BetaFeedback.id == feedback_id).first()
        assert record is not None
        
        # Confirm PII was scrubbed
        assert "john.doe@gmail.com" not in record.message
        assert "[REDACTED_EMAIL]" in record.message
        assert "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" not in record.message
        assert "[REDACTED_TOKEN]" in record.message
        assert "my_super_secret_password" not in record.message
        
        # Confirm metadata PII was scrubbed
        metadata = record.bug_metadata
        assert metadata is not None
        assert metadata["email"] == "[REDACTED_SENSITIVE_FIELD]"
        assert metadata["token"] == "[REDACTED_SENSITIVE_FIELD]"
        assert metadata["route"] == "/api/auth/login"
    finally:
        db.close()


# =====================================================================
# 🔒 TEST 2: ADMIN AUTHORIZATION & AUDITING
# =====================================================================
def test_admin_feedback_auditing(unique_beta_user, monkeypatch):
    # Admins come only from the ADMIN_EMAILS env var (no hardcoded defaults).
    monkeypatch.setenv("ADMIN_EMAILS", "eahiya@neurahire.com")
    # 1. Register a standard non-admin user
    client.post("/api/auth/register", data=unique_beta_user)
    login_res = client.post("/api/auth/login", data={"email": unique_beta_user["email"], "password": unique_beta_user["password"]})
    token = login_res.json()["token"]
    user_headers = {"Authorization": f"Bearer {token}"}

    # Standard user attempting to fetch feedback list must fail with 403 Forbidden
    forbidden_res = client.get("/api/feedback/internal", headers=user_headers)
    assert forbidden_res.status_code == 403

    # 2. Register/Login as an Admin User (by email matching configured beta admin list)
    admin_user = {
        "name": "Eahiya Admin",
        "email": "eahiya@neurahire.com",
        "password": "admin_secure_pass_123"
    }
    
    # Ensure it's registered
    client.post("/api/auth/register", data=admin_user)
    admin_login_res = client.post("/api/auth/login", data={"email": admin_user["email"], "password": admin_user["password"]})
    admin_token = admin_login_res.json()["token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Admin querying internal feedback list must succeed
    admin_res = client.get("/api/feedback/internal", headers=admin_headers)
    assert admin_res.status_code == 200
    records = admin_res.json()
    assert isinstance(records, list)


# =====================================================================
# 📈 TEST 3: DYNAMIC ONBOARDING PROGRESSION AND HINTS
# =====================================================================
def test_dynamic_onboarding_progression(unique_beta_user):
    # Register/Login
    client.post("/api/auth/register", data=unique_beta_user)
    login_res = client.post("/api/auth/login", data={"email": unique_beta_user["email"], "password": unique_beta_user["password"]})
    user_id = login_res.json()["user_id"]
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Initial State: No resumes, no saved opportunities, no goals
    res_1 = client.get("/api/profile/onboarding", headers=headers)
    assert res_1.status_code == 200
    state_1 = res_1.json()["onboarding"]
    assert state_1["current_step"] == "first_upload"
    assert "upload your resume" in state_1["hint"]
    assert state_1["completed"] is False

    db = SessionLocal()
    try:
        # 2. Simulate First Upload/Analysis
        history = AnalysisHistory(user_id=user_id, resume_name="test_onboarding.pdf", final_score=85.0)
        db.add(history)
        db.commit()

        # Check onboarding status
        res_2 = client.get("/api/profile/onboarding", headers=headers)
        state_2 = res_2.json()["onboarding"]
        assert state_2["current_step"] == "first_opportunity_save"
        assert "explore tailored roles" in state_2["hint"]

        # 3. Simulate First Opportunity Save
        opp = OpportunityTracker(user_id=user_id, opportunity_id="opp_1", title="Product Manager", company="Google")
        db.add(opp)
        db.commit()

        # Check onboarding status
        res_3 = client.get("/api/profile/onboarding", headers=headers)
        state_3 = res_3.json()["onboarding"]
        assert state_3["current_step"] == "first_goal"
        assert "set your first target Role Goal" in state_3["hint"]

        # 4. Simulate First Goal Creation
        goal = CareerGoal(user_id=user_id, target_role="Product Manager", status="On Track")
        db.add(goal)
        db.commit()

        # Check onboarding status (should be fully completed!)
        res_4 = client.get("/api/profile/onboarding", headers=headers)
        state_4 = res_4.json()["onboarding"]
        assert state_4["current_step"] == "completed"
        assert "successfully completed all onboarding steps" in state_4["hint"]
        assert state_4["completed"] is True

        # Clean up mock records
        db.delete(goal)
        db.delete(opp)
        db.delete(history)
        db.commit()
    finally:
        db.close()
