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
