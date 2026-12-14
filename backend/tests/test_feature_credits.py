"""Cover letters, AI rewrites, the role optimizer and interview sessions cost
credits for signed-in users, and the credits come back if the AI fails."""
import json
import uuid

import pytest
from fastapi.testclient import TestClient

from app.database import SessionLocal, User
from app.main import app
from app.services.llm_gateway import LLMUnavailableError, llm_gateway

client = TestClient(app)

# Free-plan costs from billing_plans.py
COVER_LETTER, AI_REWRITE, ROLE_OPTIMIZER, INTERVIEW = 5, 3, 5, 15


def _sign_up():
    body = client.post("/api/auth/register", data={
        "name": "Credit Tester",
        "email": f"credits_{uuid.uuid4()}@example.com",
        "password": "a-long-password-123",
    }).json()
    return body["user_id"], body["token"], {"Authorization": f"Bearer {body['token']}"}


def _credits(user_id):
    db = SessionLocal()
    try:
        return db.query(User).filter_by(id=user_id).first().ai_credits
    finally:
        db.close()


def _set_credits(user_id, n):
    """Give the user a known balance (and start their monthly cycle)."""
    from datetime import datetime, timezone
    db = SessionLocal()
    try:
        user = db.query(User).filter_by(id=user_id).first()
        user.ai_credits = n
        user.credits_reset_at = datetime.now(timezone.utc)
        db.commit()
    finally:
        db.close()


@pytest.fixture
def ai_ok(monkeypatch):
    async def generate(*args, **kwargs):
        return "A fine answer."

    async def generate_stream(*args, **kwargs):
        yield "A fine "
        yield "answer."

    monkeypatch.setattr(llm_gateway, "generate", generate)
    monkeypatch.setattr(llm_gateway, "generate_stream", generate_stream)


@pytest.fixture
def ai_down(monkeypatch):
    async def generate(*args, **kwargs):
        raise LLMUnavailableError()

    async def generate_stream(*args, **kwargs):
        raise LLMUnavailableError()
        yield  # pragma: no cover

    monkeypatch.setattr(llm_gateway, "generate", generate)
    monkeypatch.setattr(llm_gateway, "generate_stream", generate_stream)


COVER_FORM = {"resume_text": "Engineer with 5 years of Python.", "role": "Backend Engineer", "company": "Acme"}


def test_cover_letter_charges_signed_in_users(ai_ok):
    user_id, _, headers = _sign_up()
    _set_credits(user_id, 50)
    assert client.post("/api/cover-letter", data=COVER_FORM, headers=headers).status_code == 200
    assert _credits(user_id) == 50 - COVER_LETTER

    res = client.post("/api/cover-letter/stream", data=COVER_FORM, headers=headers)
    assert res.status_code == 200 and '"done": true' in res.text
    assert _credits(user_id) == 50 - 2 * COVER_LETTER


def test_cover_letter_is_free_for_guests(ai_ok):
    assert client.post("/api/cover-letter", data=COVER_FORM).status_code == 200


def test_cover_letter_refunds_when_ai_fails(ai_down):
    user_id, _, headers = _sign_up()
    _set_credits(user_id, 50)
    assert client.post("/api/cover-letter", data=COVER_FORM, headers=headers).status_code == 503
    res = client.post("/api/cover-letter/stream", data=COVER_FORM, headers=headers)
    assert '"error"' in res.text
    assert _credits(user_id) == 50


def test_out_of_credits_is_a_402_with_a_message(ai_ok):
    user_id, _, headers = _sign_up()
    _set_credits(user_id, COVER_LETTER - 1)
    res = client.post("/api/cover-letter", data=COVER_FORM, headers=headers)
    assert res.status_code == 402
    assert "credits" in res.json()["detail"]["message"]
    assert _credits(user_id) == COVER_LETTER - 1


def test_rewrites_charge_and_refund(ai_ok, monkeypatch):
    user_id, _, headers = _sign_up()
    _set_credits(user_id, 50)
    bullet = {"bullet": "Made the API faster", "role": "Backend Engineer", "tone": "professional"}
    assert client.post("/api/resume/enhance-achievement", json=bullet, headers=headers).status_code == 200
    assert '"done": true' in client.post("/api/resume/rewrite-bullet", json=bullet, headers=headers).text
    tone = {"content": "Made the API faster", "target_tone": "executive"}
    assert '"done": true' in client.post("/api/resume/rewrite-tone", json=tone, headers=headers).text
    assert _credits(user_id) == 50 - 3 * AI_REWRITE

    async def down(*args, **kwargs):
        raise LLMUnavailableError()
        yield  # pragma: no cover

    monkeypatch.setattr(llm_gateway, "generate_stream", down)
    assert '"error"' in client.post("/api/resume/rewrite-tone", json=tone, headers=headers).text
    assert _credits(user_id) == 50 - 3 * AI_REWRITE


def test_role_optimizer_refunds_when_it_falls_back(ai_down):
    user_id, _, headers = _sign_up()
    _set_credits(user_id, 50)
    res = client.post("/api/optimize-role", json={"role": "Data Analyst"}, headers=headers)
    assert res.status_code == 200  # the built-in guide
    assert _credits(user_id) == 50


def test_role_optimizer_charges_for_an_ai_answer(monkeypatch):
    async def generate(*args, **kwargs):
        return json.dumps({
            "role": "Data Analyst",
            "improvements": [{"title": "Add SQL projects", "detail": "Show joins and windows.", "priority": "high"}],
            "keywords": ["SQL"],
            "confidence": "high",
        })

    monkeypatch.setattr(llm_gateway, "generate", generate)
    user_id, _, headers = _sign_up()
    _set_credits(user_id, 50)
    res = client.post("/api/optimize-role", json={"role": "Data Analyst"}, headers=headers)
    assert res.status_code == 200
    assert _credits(user_id) == 50 - ROLE_OPTIMIZER


def _start_interview(token):
    with client.websocket_connect("/api/interview/live") as ws:
        ws.send_json({"type": "init", "token": token, "payload": {"role": "Backend Engineer"}})
        return ws.receive_json()


def test_interview_session_is_charged_once_at_the_start(monkeypatch):
    async def generate(*args, **kwargs):
        return json.dumps({"recruiter_fact_sheet": "x", "message": "Hi there, tell me about yourself.", "mood": "neutral"})

    monkeypatch.setattr(llm_gateway, "generate", generate)
    user_id, token, _ = _sign_up()
    _set_credits(user_id, 50)
    assert _start_interview(token)["type"] == "init_response"
    assert _credits(user_id) == 50 - INTERVIEW


def test_interview_offline_mode_is_not_charged(monkeypatch):
    async def generate(*args, **kwargs):
        return json.dumps({"message": "Offline question", "_metadata": {"degraded_mode": True}})

    monkeypatch.setattr(llm_gateway, "generate", generate)
    user_id, token, _ = _sign_up()
    _set_credits(user_id, 50)
    _start_interview(token)
    assert _credits(user_id) == 50


def test_interview_without_credits_is_refused(ai_ok):
    user_id, token, _ = _sign_up()
    _set_credits(user_id, INTERVIEW - 1)
    msg = _start_interview(token)
    assert msg["type"] == "error" and msg["code"] == "insufficient_credits"
    assert _credits(user_id) == INTERVIEW - 1
