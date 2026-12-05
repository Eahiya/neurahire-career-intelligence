# backend/tests/test_security_hardening.py
"""Regression tests for the Phase 1 security hardening."""
import uuid

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app import config
from app.auth import create_access_token, create_refresh_token, create_reset_token
from app.database import SessionLocal, User
from app.limiter_config import rate_limit_key, anon_stricter
from app.main import app
from app.routers import interview_questions

client = TestClient(app)


@pytest.fixture
def user_creds():
    creds = {
        "name": "Security Tester",
        "email": f"sec_{uuid.uuid4()}@example.com",
        "password": "original-password-123",
    }
    res = client.post("/api/auth/register", data=creds)
    assert res.status_code == 200
    creds.update(res.json())
    return creds


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def _load_user(user_id):
    db = SessionLocal()
    try:
        return db.query(User).filter(User.id == user_id).first()
    finally:
        db.close()


# ---------------------------------------------------------------- secret key

def test_missing_jwt_secret_refuses_to_start_in_production(monkeypatch):
    monkeypatch.delenv("JWT_SECRET_KEY", raising=False)
    monkeypatch.delenv("SECRET_KEY", raising=False)
    monkeypatch.setattr(config, "_is_non_production", lambda: False)
    with pytest.raises(RuntimeError, match="JWT_SECRET_KEY"):
        config._resolve_secret_key()


def test_configured_jwt_secret_is_used(monkeypatch):
    monkeypatch.setenv("JWT_SECRET_KEY", "x" * 48)
    monkeypatch.setattr(config, "_is_non_production", lambda: False)
    assert config._resolve_secret_key() == "x" * 48


def test_dev_without_secret_gets_random_ephemeral_secret(monkeypatch):
    monkeypatch.delenv("JWT_SECRET_KEY", raising=False)
    monkeypatch.delenv("SECRET_KEY", raising=False)
    a, b = config._resolve_secret_key(), config._resolve_secret_key()
    assert a != b and len(a) >= 32
    assert a != "super_secret_key_change_this"


# ---------------------------------------------------------- token revocation

def test_password_reset_link_is_single_use_and_revokes_sessions(user_creds):
    user = _load_user(user_creds["user_id"])
    reset_token = create_reset_token(user)
    old_access = user_creds["token"]
    old_refresh = user_creds["refresh_token"]

    assert client.get("/api/profile", headers=_auth(old_access)).status_code == 200

    res = client.post("/api/auth/reset-password", data={"token": reset_token, "password": "new-password-456"})
    assert res.status_code == 200

    # Same link again: rejected.
    res = client.post("/api/auth/reset-password", data={"token": reset_token, "password": "attacker-pass"})
    assert res.status_code == 400

    # Sessions issued before the reset no longer work.
    assert client.get("/api/profile", headers=_auth(old_access)).status_code == 401
    assert client.post("/api/auth/refresh", data={"refresh_token": old_refresh}).status_code == 401

    # The new password works.
    res = client.post("/api/auth/login", data={"email": user_creds["email"], "password": "new-password-456"})
    assert res.status_code == 200


def test_refresh_rotates_tokens(user_creds):
    res = client.post("/api/auth/refresh", data={"refresh_token": user_creds["refresh_token"]})
    assert res.status_code == 200
    body = res.json()
    assert client.get("/api/profile", headers=_auth(body["token"])).status_code == 200


def test_token_types_are_not_interchangeable(user_creds):
    user = _load_user(user_creds["user_id"])
    # An access token can't be used as a refresh token, nor a refresh/reset token as access.
    assert client.post("/api/auth/refresh", data={"refresh_token": create_access_token(user)}).status_code == 401
    assert client.get("/api/profile", headers=_auth(create_refresh_token(user))).status_code == 401
    assert client.get("/api/profile", headers=_auth(create_reset_token(user))).status_code == 401


# ------------------------------------------------- auth on paid AI endpoints

@pytest.mark.parametrize("path,body", [
    ("/api/resume/rewrite-bullet", {"bullet": "Did things"}),
    ("/api/resume/ai-feedback", {"role": "Engineer"}),
    ("/api/tts", {"text": "hello", "voice": "en-US-GuyNeural"}),
    ("/api/interview/init", {"role": "Eng", "skills": [], "mode": "x", "persona": "y"}),
    ("/api/interview-questions", {"role": "Eng", "skills": []}),
    ("/api/interview/report", {"history": [], "role": "Eng", "mode": "technical"}),
    ("/api/internal/intelligence/recruiter-critique", {}),
])
def test_ai_endpoints_require_auth(path, body):
    assert client.post(path, json=body).status_code == 401


def test_oversized_text_is_rejected(user_creds):
    res = client.post(
        "/api/resume/rewrite-bullet",
        json={"bullet": "x" * 50_000},
        headers=_auth(user_creds["token"]),
    )
    assert res.status_code == 422


def test_oversized_upload_is_rejected():
    big = b"%PDF-1.4\n" + b"0" * (6 * 1024 * 1024)
    res = client.post("/api/analyze_v2", files={"resume": ("big.pdf", big, "application/pdf")})
    assert res.status_code == 413


# ----------------------------------------------------------------- websocket

def test_live_interview_ws_rejects_missing_token():
    with client.websocket_connect("/api/interview/live") as ws:
        ws.send_json({"type": "init", "payload": {"role": "Engineer"}})
        msg = ws.receive_json()
        assert msg["type"] == "error" and msg["code"] == "unauthorized"
        with pytest.raises(WebSocketDisconnect) as exc:
            ws.receive_json()
        assert exc.value.code == 4401


def test_live_interview_ws_accepts_valid_token_and_rate_limits(user_creds, monkeypatch):
    class _Exhausted:
        def hit(self, key):
            return False

    # An exhausted bucket proves auth passed without making a real LLM call.
    monkeypatch.setattr(interview_questions, "_WS_INIT_LIMIT", _Exhausted())
    with client.websocket_connect("/api/interview/live") as ws:
        ws.send_json({"type": "init", "token": user_creds["token"], "payload": {"role": "Engineer"}})
        msg = ws.receive_json()
        assert msg["type"] == "error" and msg["code"] == "rate_limited"


# ------------------------------------------------------------- rate-limit key

class _FakeConn:
    def __init__(self, headers, host="10.0.0.1"):
        self.headers = {k.lower(): v for k, v in headers.items()}
        self.client = type("C", (), {"host": host})()


def test_rate_limit_key_uses_user_for_authenticated_requests(user_creds):
    key = rate_limit_key(_FakeConn({"Authorization": f"Bearer {user_creds['token']}"}))
    assert key == f"user:{user_creds['user_id']}"


def test_rate_limit_key_ignores_spoofed_forwarded_for_prefix():
    # Client forged "1.2.3.4"; the trusted proxy appended the real peer.
    key = rate_limit_key(_FakeConn({"X-Forwarded-For": "1.2.3.4, 203.0.113.9"}))
    assert key == "ip:203.0.113.9"


def test_anonymous_callers_get_stricter_limits():
    limit = anon_stricter("10/minute", "3/minute")
    assert limit("user:1") == "10/minute"
    assert limit("ip:203.0.113.9") == "3/minute"


# ---------------------------------------------------------------------- admin

def test_default_admin_email_is_not_admin(monkeypatch):
    monkeypatch.delenv("ADMIN_EMAILS", raising=False)
    monkeypatch.delenv("BETA_ADMIN_EMAILS", raising=False)
    creds = {"name": "Squatter", "email": "admin@neurahire.com", "password": "whatever-123"}
    client.post("/api/auth/register", data=creds)
    token = client.post("/api/auth/login", data={"email": creds["email"], "password": creds["password"]}).json()["token"]
    assert client.get("/api/feedback/internal", headers=_auth(token)).status_code == 403
