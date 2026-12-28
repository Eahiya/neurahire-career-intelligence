"""Deleting an account removes the user and everything stored for them."""
import uuid

from fastapi.testclient import TestClient

from app.database import SessionLocal, User
from app.db.models import AnalysisHistory, BillingEvent, IntelligenceMetadata, UserResume
from app.main import app

client = TestClient(app)
URL = "/api/auth/account/delete"
PASSWORD = "a-long-password-123"


def _sign_up():
    res = client.post("/api/auth/register", data={
        "name": "Delete Tester",
        "email": f"delete_{uuid.uuid4()}@example.com",
        "password": PASSWORD,
    })
    assert res.status_code == 200
    body = res.json()
    return body["user_id"], {"Authorization": f"Bearer {body['token']}"}


def _store_data(user_id):
    db = SessionLocal()
    try:
        analysis = AnalysisHistory(user_id=user_id, resume_name="cv.pdf", ats_score=70, final_score=60)
        db.add(analysis)
        db.flush()
        db.add(IntelligenceMetadata(analysis_id=analysis.id))
        db.add(UserResume(user_id=user_id, resume_name="cv.pdf", resume_text="Jane Doe, engineer"))
        db.add(BillingEvent(user_id=user_id, event_type="payment.succeeded", amount_usd=5.0))
        db.commit()
        return analysis.id
    finally:
        db.close()


def test_deletes_the_user_and_their_data():
    user_id, headers = _sign_up()
    other_id, _ = _sign_up()
    analysis_id = _store_data(user_id)
    _store_data(other_id)

    res = client.post(URL, data={"password": PASSWORD}, headers=headers)
    assert res.status_code == 200

    db = SessionLocal()
    try:
        assert db.query(User).filter_by(id=user_id).first() is None
        assert db.query(AnalysisHistory).filter_by(user_id=user_id).count() == 0
        assert db.query(IntelligenceMetadata).filter_by(analysis_id=analysis_id).count() == 0
        assert db.query(UserResume).filter_by(user_id=user_id).count() == 0
        # Payment records are kept but no longer point at anyone.
        assert db.query(BillingEvent).filter_by(user_id=user_id).count() == 0
        # The other user's data is untouched.
        assert db.query(User).filter_by(id=other_id).first() is not None
        assert db.query(AnalysisHistory).filter_by(user_id=other_id).count() == 1
        assert db.query(UserResume).filter_by(user_id=other_id).count() == 1
        assert db.query(BillingEvent).filter_by(user_id=other_id).count() == 1
    finally:
        db.close()

    # The old token no longer works.
    assert client.get("/api/history", headers=headers).status_code == 401


def test_wrong_password_deletes_nothing():
    user_id, headers = _sign_up()
    _store_data(user_id)
    res = client.post(URL, data={"password": "not-my-password"}, headers=headers)
    assert res.status_code == 403
    db = SessionLocal()
    try:
        assert db.query(User).filter_by(id=user_id).first() is not None
        assert db.query(UserResume).filter_by(user_id=user_id).count() == 1
    finally:
        db.close()


def test_requires_sign_in():
    res = client.post(URL, data={"password": PASSWORD})
    assert res.status_code == 401
