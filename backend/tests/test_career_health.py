"""Career health is only scored once the user has checked a resume."""
import uuid

from fastapi.testclient import TestClient

from app.database import SessionLocal
from app.main import app
from app.db.models import AnalysisHistory

client = TestClient(app)
URL = "/api/career-progression/health"


def _sign_up():
    res = client.post("/api/auth/register", data={
        "name": "Health Tester",
        "email": f"health_{uuid.uuid4()}@example.com",
        "password": "a-long-password-123",
    })
    assert res.status_code == 200
    body = res.json()
    return body["user_id"], {"Authorization": f"Bearer {body['token']}"}


def test_no_score_before_any_resume_check():
    _, headers = _sign_up()
    body = client.get(URL, headers=headers).json()
    assert body == {"health_score": None, "breakdown": None, "needs_analysis": True}


def test_scored_from_the_latest_check():
    user_id, headers = _sign_up()
    db = SessionLocal()
    try:
        db.add(AnalysisHistory(user_id=user_id, resume_name="cv.pdf", ats_score=80, final_score=70))
        db.commit()
    finally:
        db.close()
    body = client.get(URL, headers=headers).json()
    assert body["needs_analysis"] is False
    assert body["breakdown"]["ats"] == 80
    # No profile filled in counts as 0% complete, not an invented baseline.
    assert body["breakdown"]["completeness"] == 0
    assert body["health_score"] == int(80 * 0.4 + 0 + 60 * 0.3)


# ── Next-role suggestions (formerly "Find My Twin") ──

TWIN = "/api/career-progression/twin"


def _with_analysis():
    user_id, headers = _sign_up()
    db = SessionLocal()
    try:
        db.add(AnalysisHistory(user_id=user_id, resume_name="cv.pdf", ats_score=70, final_score=60))
        db.commit()
    finally:
        db.close()
    return headers


def test_next_role_needs_a_resume_check_first():
    _, headers = _sign_up()
    assert client.get(TWIN, headers=headers).json() == {"needs_analysis": True}


def test_next_role_drops_invented_statistics(monkeypatch):
    import json as _json

    async def fake_generate(prompt, **kw):
        assert "Do NOT include numbers of people" in prompt
        return _json.dumps({
            "twinsCount": 784,
            "skills": ["Kubernetes", "System Design", "GraphQL", "Extra"],
            "steps": [
                "82% of people like you did a mock interview.",
                "Build and deploy a small service end to end.",
                "Twins saw a $28,500 raise.",
            ],
        })

    monkeypatch.setattr("app.routers.career_progression_routes.llm_gateway.generate", fake_generate)
    body = client.get(TWIN, headers=_with_analysis()).json()
    assert body["skills"] == ["Kubernetes", "System Design", "GraphQL"]
    assert body["steps"] == ["Build and deploy a small service end to end."]
    assert "twinsCount" not in body


def test_report_prompt_carries_real_scores_only():
    from app.services.career_progression import build_weekly_report_prompt
    two = build_weekly_report_prompt("Data Analyst", 60, [63.0, 73.0])
    assert "oldest to newest: 63, 73" in two
    one = build_weekly_report_prompt("Data Analyst", 60, [63.0])
    assert "No change can be measured yet" in one
    assert "Do not claim" in one


def test_missions_use_the_resumes_missing_skills():
    from app.routers.career_progression_routes import _missing_skills
    row = AnalysisHistory(missing_skills='["Kubernetes", "", 3]')
    assert _missing_skills(row) == ["Resume does not show Kubernetes"]
    assert _missing_skills(None) == []
