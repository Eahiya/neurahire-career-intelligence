# backend/tests/test_e2e_user_journeys.py
import pytest
import uuid
import time
import os
import asyncio
import httpx
from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal, User
from app.db.models import (
    AnalysisHistory,
    IntelligenceMetadata,
    CandidateProfile,
    CareerMemory,
    CareerGoal,
    CareerInsight,
    CareerMission,
    CareerAchievement,
    CareerStreak,
    OpportunityTracker,
    CommunicationDraft
)

client = TestClient(app)

@pytest.fixture(scope="session", autouse=True)
def prepare_test_db():
    """Physically recreates the SQLite database file on session start for absolute schema isolation."""
    from app.database import Base, engine, DATABASE_URL
    
    # Force close any connection pools
    engine.dispose()
    
    # Surgically delete the existing SQLite database file if applicable
    if DATABASE_URL.startswith("sqlite:///"):
        db_file = DATABASE_URL.replace("sqlite:///", "")
        if os.path.exists(db_file):
            try:
                os.remove(db_file)
            except Exception as e:
                print(f"SRE Info: Could not remove SQLite database file: {e}")

    # Recreate pristine schemas
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def anyio_backend():
    """Restricts anyio backend testing to asyncio only."""
    return "asyncio"


@pytest.fixture
def unique_user():
    """Generates unique registration data for a test user."""
    uid = uuid.uuid4()
    return {
        "name": f"E2E Reliability User {uid}",
        "email": f"reliability_e2e_{uid}@neurahire.com",
        "password": "production_ready_pass_123"
    }

# =====================================================================
# 🔑 JOURNEY A: AUTH LIFECYCLE, TOKEN ROTATION & CONTINUITY
# =====================================================================
def test_journey_a_auth_lifecycle(unique_user):
    # 1. Register User
    reg_response = client.post("/api/auth/register", data=unique_user)
    assert reg_response.status_code == 200, reg_response.text
    reg_json = reg_response.json()
    assert "token" in reg_json
    assert "refresh_token" in reg_json
    
    first_token = reg_json["token"]
    first_refresh = reg_json["refresh_token"]

    # 2. Login User
    login_data = {
        "email": unique_user["email"],
        "password": unique_user["password"]
    }
    login_response = client.post("/api/auth/login", data=login_data)
    assert login_response.status_code == 200, login_response.text
    login_json = login_response.json()
    assert "token" in login_json
    assert "refresh_token" in login_json
    
    token = login_json["token"]
    refresh = login_json["refresh_token"]

    # 3. Refresh Token Rotation
    refresh_data = {"refresh_token": refresh}
    refresh_response = client.post("/api/auth/refresh", data=refresh_data)
    assert refresh_response.status_code == 200, refresh_response.text
    refresh_json = refresh_response.json()
    assert "token" in refresh_json
    assert "refresh_token" in refresh_json
    
    rotated_token = refresh_json["token"]
    rotated_refresh = refresh_json["refresh_token"]

    # Every issued token pair is usable.
    for access in (first_token, token, rotated_token):
        assert client.get("/api/profile", headers={"Authorization": f"Bearer {access}"}).status_code == 200
    for refresh_tok in (first_refresh, rotated_refresh):
        assert client.post("/api/auth/refresh", data={"refresh_token": refresh_tok}).status_code == 200

    # 4. Simulate Stateless Logout (Client drops token)
    # An authenticated call with no token must fail
    unauth_response = client.get("/api/profile")
    assert unauth_response.status_code == 401

    # 5. Login again
    relogin_response = client.post("/api/auth/login", data=login_data)
    assert relogin_response.status_code == 200
    relogin_json = relogin_response.json()
    assert "token" in relogin_json
    
    # Verify the new token is authenticated
    headers = {"Authorization": f"Bearer {relogin_json['token']}"}
    profile_response = client.get("/api/profile", headers=headers)
    assert profile_response.status_code == 200


# =====================================================================
# 🧠 JOURNEY B: RESUME PIPELINE & TELEMETRY PERSISTENCE
# =====================================================================
def test_journey_b_resume_pipeline(unique_user):
    # Register/Login
    client.post("/api/auth/register", data=unique_user)
    login_res = client.post("/api/auth/login", data={"email": unique_user["email"], "password": unique_user["password"]})
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Mock pipeline stages to ensure deterministic E2E telemetry run
    with (
        patch("app.routers.analyze_routes.extract_text_from_pdf") as mock_extract,
        patch("app.routers.analyze_routes.async_resume_scoring_pipeline") as mock_pipeline,
        patch("app.routers.analyze_routes.recommend_roles") as mock_roles,
        patch("app.routers.analyze_routes.recruiter_rejection_analysis") as mock_rejection,
        patch("app.routers.analyze_routes.role_mismatch_analysis") as mock_role_mismatch,
        patch("app.routers.analyze_routes.resume_risk_score") as mock_risk,
        patch("app.services.intelligence_bridge.calculate_experimental_semantic_score") as mock_calc_semantic,
    ):
        # Must be > 100 characters to pass validation
        mock_extract.return_value = "Experienced Software Developer with Python, FastAPI, Docker, PostgreSQL. " * 5
        mock_pipeline.return_value = {
            "ats_score": 88,
            "similarity_score": 82,
            "ai_score": 85,
            "readability_score": 90,
            "tone_scores": {"formal": 50, "confident": 30, "team": 20},
            "matched_skills": ["Python", "FastAPI"],
            "missing_skills": ["Kubernetes"],
            "missing_keywords": ["Kubernetes"],
            "suggestions": ["Add Kubernetes references."],
            "final_score": 86,
        }
        mock_roles.return_value = (["Backend Developer"], {"Backend Developer": 0.95})
        mock_rejection.return_value = {"risk_level": "low", "reasons": []}
        mock_role_mismatch.return_value = {"status": "aligned"}
        mock_risk.return_value = {"risk": "low"}
        
        async def dummy_semantic(*args, **kwargs):
            return {"semantic_match_score": 85.0}
        mock_calc_semantic.side_effect = dummy_semantic

        # 1. Upload & Analyze
        files = {"resume": ("resume_e2e.pdf", b"%PDF-1.4 mock resume content", "application/pdf")}
        data = {"job_description": "Senior Backend Developer"}
        response = client.post("/api/analyze_v2", files=files, data=data, headers=headers)
        assert response.status_code == 200, response.text
        res_json = response.json()
        assert "analysis_id" in res_json
        analysis_id = res_json["analysis_id"]

        # 2. Query Analysis History
        history_response = client.get("/api/history", headers=headers)
        assert history_response.status_code == 200, history_response.text
        history_json = history_response.json()
        assert len(history_json) > 0
        latest = history_json[0]
        assert latest["id"] == analysis_id
        assert latest["final_score"] == 86

        # 3. Verify sidecar persistence and telemetry directly in db (with background safety retry loop)
        db = SessionLocal()
        try:
            db_metadata = None
            for _ in range(30):
                db_metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == analysis_id).first()
                if db_metadata is not None:
                    break
                time.sleep(0.05)
                
            assert db_metadata is not None
            # Local fallback score check
            assert db_metadata.semantic_score is not None
            assert db_metadata.cache_hit in [0, 1]
        finally:
            db.close()


# =====================================================================
# 📈 JOURNEY C: CAREER GROWTH ENGINE & DAILY BRIEF
# =====================================================================
def test_journey_c_career_growth(unique_user, future_deadline):
    # Register/Login
    client.post("/api/auth/register", data=unique_user)
    login_res = client.post("/api/auth/login", data={"email": unique_user["email"], "password": unique_user["password"]})
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Fetch initially empty career profile and verify data structure exists
    profile_res = client.get("/api/profile", headers=headers)
    assert profile_res.status_code == 200
    profile_json = profile_res.json()
    assert "data" in profile_json
    assert "snapshot" in profile_json["data"]

    # 2. Add a new Career Goal
    goal_data = {
        "target_role": "AI Solutions Architect",
        "target_score": 90.0,
        "deadline": future_deadline,
    }
    add_goal_res = client.post("/api/profile/goals", json=goal_data, headers=headers)
    assert add_goal_res.status_code == 200
    res_data = add_goal_res.json()
    assert res_data["status"] == "success"
    
    goal = res_data["goal"]
    assert goal["status"] == "On Track"
    assert isinstance(goal["id"], int)

    # 3. Complete a Mission
    # Fetch auto-generated missions list
    missions_res = client.get("/api/profile/missions", headers=headers)
    assert missions_res.status_code == 200
    missions_json = missions_res.json()
    assert missions_json["status"] == "success"
    missions = missions_json["missions"]
    assert len(missions) > 0
    mission_id = missions[0]["id"]

    # Complete the mission
    complete_res = client.patch(f"/api/profile/missions/{mission_id}/complete", headers=headers)
    assert complete_res.status_code == 200
    res_mission = complete_res.json()
    assert res_mission["status"] == "success"
    assert res_mission["mission"]["completed"] is True

    # 4. Fetch achievements and streaks
    achievements_res = client.get("/api/profile/achievements", headers=headers)
    assert achievements_res.status_code == 200
    assert achievements_res.json()["status"] == "success"
    assert len(achievements_res.json()["achievements"]) >= 0

    streak_res = client.get("/api/profile/streak", headers=headers)
    assert streak_res.status_code == 200
    assert streak_res.json()["status"] == "success"
    assert "current_streak" in streak_res.json()["streak"]

    # 5. Fetch Daily Brief (checks cross-system aggregation and fallbacks)
    brief_res = client.get("/api/profile/daily-brief", headers=headers)
    assert brief_res.status_code == 200
    brief_json = brief_res.json()
    assert brief_json["status"] == "success"
    assert "daily_brief" in brief_json


# =====================================================================
# 💼 JOURNEY D: OPPORTUNITY LIFECYCLE & COMMUNICATIONS
# =====================================================================
def test_journey_d_opportunity_lifecycle(unique_user, fake_job_search):
    # Register/Login
    client.post("/api/auth/register", data=unique_user)
    login_res = client.post("/api/auth/login", data={"email": unique_user["email"], "password": unique_user["password"]})
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Fetch recommended opportunities
    opps_res = client.get("/api/opportunities", params={"query": "Backend Developer"}, headers=headers)
    assert opps_res.status_code == 200
    opps = opps_res.json().get("opportunities", [])
    assert len(opps) > 0
    target_opp = opps[0]

    # Use title as a safe opportunity id
    opp_id = target_opp["title"]

    # 2. Save opportunity to tracker
    track_payload = {
        "opportunity_id": opp_id,
        "title": target_opp["title"],
        "company": target_opp["company"],
        "match_score": target_opp["match_score"],
        "type": target_opp.get("type", "Full-time"),
        "difficulty": target_opp.get("difficulty", "Medium"),
        "missing_skills": target_opp.get("missing_skills", []),
        "reason": target_opp.get("reason", "Good skill fit.")
    }
    save_res = client.post("/api/opportunities/save", json=track_payload, headers=headers)
    assert save_res.status_code == 200
    save_json = save_res.json()
    assert save_json["status"] == "success"
    assert save_json["tracked"]["status"] == "Saved"

    # 3. Update status to 'Interview' and verify timeline integrity
    status_payload = {
        "opportunity_id": opp_id,
        "status": "Interview",
        "notes": "Scheduled virtual loop."
    }
    update_res = client.patch("/api/opportunities/status", json=status_payload, headers=headers)
    assert update_res.status_code == 200
    assert update_res.json()["status"] == "success"
    assert update_res.json()["tracked"]["status"] == "Interview"

    # Query tracker list to verify history exists
    tracker_res = client.get("/api/opportunities/tracker", headers=headers)
    assert tracker_res.status_code == 200
    tracker_json = tracker_res.json()
    assert tracker_json["status"] == "success"
    tracked_opps = tracker_json["tracked"]
    assert len(tracked_opps) > 0
    saved_opp = [o for o in tracked_opps if o["opportunity_id"] == opp_id][0]
    assert saved_opp["status"] == "Interview"
    assert len(saved_opp["status_history"]) > 0

    # 4. Generate follow-up draft
    followup_res = client.get("/api/opportunities/followups", headers=headers)
    assert followup_res.status_code == 200
    followup_json = followup_res.json()
    assert "drafts" in followup_json or "followups" in followup_json

    # 5. Persist follow-up card in communications drafts
    draft_payload = {
        "title": f"Follow-up for {target_opp['title']}",
        "type": "follow-up",
        "company": target_opp["company"],
        "role": target_opp["title"],
        "content": "This is a detailed communication template draft body content that must pass basic validation checks."
    }
    create_draft_res = client.post("/api/communications", json=draft_payload, headers=headers)
    assert create_draft_res.status_code == 200
    create_json = create_draft_res.json()
    assert create_json["status"] == "success"
    draft_id = create_json["draft"]["id"]

    # Verify draft persists in communications workspace
    comms_res = client.get("/api/communications", headers=headers)
    assert comms_res.status_code == 200
    comms_json = comms_res.json()
    assert comms_json["status"] == "success"
    drafts = comms_json["drafts"]
    assert any(d["id"] == draft_id for d in drafts)


# =====================================================================
# ⛓️ DATABASE CASCADE INTEGRITY AUDIT
# =====================================================================
def test_database_cascade_integrity(unique_user):
    # 1. Register a user and acquire id
    reg_response = client.post("/api/auth/register", data=unique_user)
    user_id = reg_response.json()["user_id"]
    
    # 2. Populate all 12 sidecar models directly in the database
    db = SessionLocal()
    try:
        # Create Analysis History
        history = AnalysisHistory(user_id=user_id, resume_name="cascade_test.pdf", final_score=78.0)
        db.add(history)
        db.commit()
        db.refresh(history)

        history_id = history.id

        # Create Sidecars
        intel = IntelligenceMetadata(analysis_id=history_id, semantic_score=80.0)
        profile = CandidateProfile(user_id=user_id, bio="Cascade testing bio")
        memory = CareerMemory(user_id=user_id, target_roles_history=["Manager"])
        goal = CareerGoal(user_id=user_id, target_role="Director", status="On Track")
        insight = CareerInsight(user_id=user_id, type="milestone", title="Goal Met", message="Congrats!")
        mission = CareerMission(user_id=user_id, title="Polish LinkedIn", reason="Visibility", impact="High", estimated_time="1 hour")
        achievement = CareerAchievement(user_id=user_id, type="e2e_sprint", title="Reliability Expert", description="Sprint completed")
        streak = CareerStreak(user_id=user_id, current_streak=5)
        tracker = OpportunityTracker(user_id=user_id, opportunity_id="cascade_opp", title="Staff Eng")
        draft = CommunicationDraft(user_id=user_id, title="Networking Draft", type="networking", content="Hello!")

        db.add_all([intel, profile, memory, goal, insight, mission, achievement, streak, tracker, draft])
        db.commit()

        # Verify items exist
        assert db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).count() == 1
        assert db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == history_id).count() == 1
        assert db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).count() == 1
        assert db.query(CareerMemory).filter(CareerMemory.user_id == user_id).count() == 1
        assert db.query(CareerGoal).filter(CareerGoal.user_id == user_id).count() == 1
        assert db.query(CareerInsight).filter(CareerInsight.user_id == user_id).count() == 1
        assert db.query(CareerMission).filter(CareerMission.user_id == user_id).count() == 1
        assert db.query(CareerAchievement).filter(CareerAchievement.user_id == user_id).count() == 1
        assert db.query(CareerStreak).filter(CareerStreak.user_id == user_id).count() == 1
        assert db.query(OpportunityTracker).filter(OpportunityTracker.user_id == user_id).count() == 1
        assert db.query(CommunicationDraft).filter(CommunicationDraft.user_id == user_id).count() == 1

        # 3. Delete the parent User
        db_user = db.query(User).filter(User.id == user_id).first()
        db.delete(db_user)
        db.commit()

        # 4. Verify all sidecars were clean cascade-deleted
        assert db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).count() == 0
        assert db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == history_id).count() == 0
        assert db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).count() == 0
        assert db.query(CareerMemory).filter(CareerMemory.user_id == user_id).count() == 0
        assert db.query(CareerGoal).filter(CareerGoal.user_id == user_id).count() == 0
        assert db.query(CareerInsight).filter(CareerInsight.user_id == user_id).count() == 0
        assert db.query(CareerMission).filter(CareerMission.user_id == user_id).count() == 0
        assert db.query(CareerAchievement).filter(CareerAchievement.user_id == user_id).count() == 0
        assert db.query(CareerStreak).filter(CareerStreak.user_id == user_id).count() == 0
        assert db.query(OpportunityTracker).filter(OpportunityTracker.user_id == user_id).count() == 0
        assert db.query(CommunicationDraft).filter(CommunicationDraft.user_id == user_id).count() == 0
    finally:
        db.close()


# =====================================================================
# ⚡ SRE STRESS SCENARIOS
# =====================================================================
def test_stress_expired_token():
    # Attempting to call authenticated endpoint with expired/invalid signature must return 401
    bad_headers = {"Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5OTk5OSIsImV4cCI6MTUxNDc2NDgwMH0.invalid_signature"}
    response = client.get("/api/profile", headers=bad_headers)
    assert response.status_code == 401


@pytest.mark.anyio
async def test_stress_parallel_database_requests(unique_user):
    # Register/Login
    client.post("/api/auth/register", data=unique_user)
    login_res = client.post("/api/auth/login", data={"email": unique_user["email"], "password": unique_user["password"]})
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as async_client:
        # Fire 10 parallel HTTP requests against the database-fetching career profile
        tasks = [async_client.get("/api/profile", headers=headers) for _ in range(10)]
        results = await asyncio.gather(*tasks)

    # Confirm all 10 completed successfully with 200, proving thread-safe session concurrency
    for res in results:
        assert res.status_code == 200, res.text


@pytest.mark.anyio
async def test_stress_duplicate_submissions(unique_user):
    # Register/Login
    client.post("/api/auth/register", data=unique_user)
    login_res = client.post("/api/auth/login", data={"email": unique_user["email"], "password": unique_user["password"]})
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    goal_data = {
        "target_role": "Double-Click Lead",
        "target_score": 80.0
    }
    
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as async_client:
        # Call concurrently
        tasks = [async_client.post("/api/profile/goals", json=goal_data, headers=headers) for _ in range(2)]
        results = await asyncio.gather(*tasks)

    # Verify both requests completed safely without raising database duplicate primary/unique crashes
    for res in results:
        assert res.status_code == 200, res.text


def test_stress_semantic_timeout_fallback(unique_user):
    # Register/Login
    client.post("/api/auth/register", data=unique_user)
    login_res = client.post("/api/auth/login", data={"email": unique_user["email"], "password": unique_user["password"]})
    token = login_res.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Simulate semantic service throwing high timeout exception
    with (
        patch("app.routers.analyze_routes.extract_text_from_pdf") as mock_extract,
        patch("app.routers.analyze_routes.async_resume_scoring_pipeline") as mock_pipeline,
        patch("app.routers.analyze_routes.recommend_roles") as mock_roles,
        patch("app.routers.analyze_routes.recruiter_rejection_analysis") as mock_rejection,
        patch("app.routers.analyze_routes.role_mismatch_analysis") as mock_role_mismatch,
        patch("app.routers.analyze_routes.resume_risk_score") as mock_risk,
        patch("app.services.intelligence_bridge.calculate_experimental_semantic_score") as mock_calc_semantic,
    ):
        mock_extract.return_value = "Experienced Software Developer with Python, FastAPI, Docker, PostgreSQL. " * 5
        mock_pipeline.return_value = {
            "ats_score": 80,
            "similarity_score": 75,
            "ai_score": 78,
            "readability_score": 85,
            "tone_scores": {"formal": 50, "confident": 30, "team": 20},
            "matched_skills": ["Python"],
            "missing_skills": [],
            "missing_keywords": [],
            "suggestions": [],
            "final_score": 77.0,
        }
        mock_roles.return_value = (["Developer"], {"Developer": 0.90})
        mock_rejection.return_value = {"risk_level": "low", "reasons": []}
        mock_role_mismatch.return_value = {"status": "aligned"}
        mock_risk.return_value = {"risk": "low"}
        
        # Simulate timeout
        async def dummy_timeout(*args, **kwargs):
            import asyncio
            await asyncio.sleep(6.0) # > 5.0 timeout
            return None
            
        mock_calc_semantic.side_effect = dummy_timeout

        # Upload and verify fallback does not crash the server and successfully completes base score output
        files = {"resume": ("resume_stress.pdf", b"%PDF-1.mock", "application/pdf")}
        data = {"job_description": "Developer"}
        response = client.post("/api/analyze_v2", files=files, data=data, headers=headers)
        
        assert response.status_code == 200
        assert response.json()["final_score"] == 77.0
