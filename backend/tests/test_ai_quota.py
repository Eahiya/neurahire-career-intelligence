"""One caller can't use up the shared AI quota for everyone."""
import pytest

from app.config import settings
from app.services.ai_quota import ai_quota, set_caller
from app.services.llm_gateway import AIQuotaExceededError, LLMGateway


class _Echo:
    default_model = "echo"

    def __init__(self):
        self.calls = 0

    async def generate(self, prompt, system_instruction=None, temperature=0.7, model=None):
        self.calls += 1
        return f"reply {self.calls}"


@pytest.fixture
def gateway(monkeypatch):
    monkeypatch.setattr(settings, "AI_DAILY_LIMIT_PER_USER", 2)
    monkeypatch.setattr(settings, "AI_DAILY_LIMIT_PER_GUEST", 1)
    ai_quota.reset()
    monkeypatch.setattr(ai_quota, "enabled", True)
    gw = LLMGateway()
    provider = _Echo()
    gw.providers = [provider]
    yield gw, provider
    ai_quota.reset()
    set_caller(None)


@pytest.mark.asyncio
async def test_user_is_stopped_after_the_daily_limit(gateway):
    gw, provider = gateway
    set_caller("user:1")
    await gw.generate("a")
    await gw.generate("b")
    with pytest.raises(AIQuotaExceededError):
        await gw.generate("c")
    assert provider.calls == 2

    # Someone else still gets through.
    set_caller("user:2")
    assert await gw.generate("d") == "reply 3"


@pytest.mark.asyncio
async def test_guests_have_a_lower_limit(gateway):
    gw, _ = gateway
    set_caller("ip:203.0.113.9")
    await gw.generate("a")
    with pytest.raises(AIQuotaExceededError):
        await gw.generate("b")


@pytest.mark.asyncio
async def test_cache_hits_and_calls_outside_a_request_are_free(gateway):
    gw, provider = gateway
    set_caller("user:1")
    await gw.generate("same", use_cache=True)
    for _ in range(5):
        await gw.generate("same", use_cache=True)
    assert provider.calls == 1
    assert ai_quota.used("user:1") == 1

    set_caller(None)  # e.g. the evaluation runner
    for _ in range(5):
        await gw.generate(f"script {_}")


@pytest.mark.asyncio
async def test_offline_replies_when_allowed(gateway):
    gw, provider = gateway
    set_caller("ip:203.0.113.9")
    await gw.generate("a")
    reply = await gw.generate("b", allow_mock=True)
    assert provider.calls == 1
    assert reply  # MockProvider's labelled offline reply


@pytest.mark.asyncio
async def test_zero_turns_the_limit_off(gateway, monkeypatch):
    gw, provider = gateway
    monkeypatch.setattr(settings, "AI_DAILY_LIMIT_PER_GUEST", 0)
    set_caller("ip:203.0.113.9")
    for i in range(5):
        await gw.generate(f"x{i}")
    assert provider.calls == 5


def test_over_limit_request_gets_a_429_with_the_reason(monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app

    async def over_limit(*args, **kwargs):
        raise AIQuotaExceededError()

    @app.get("/__test_quota")
    async def _route():
        await over_limit()

    try:
        res = TestClient(app).get("/__test_quota")
        assert res.status_code == 429
        assert "today's AI limit" in res.json()["detail"]
    finally:
        app.router.routes = [r for r in app.router.routes if getattr(r, "path", "") != "/__test_quota"]


def test_requests_are_counted_against_the_signed_in_user():
    import uuid
    from fastapi.testclient import TestClient
    from app.main import app
    from app.services.ai_quota import current_caller

    @app.get("/__test_caller")
    async def _route():
        return {"caller": current_caller()}

    client = TestClient(app)
    try:
        assert client.get("/__test_caller").json()["caller"].startswith("ip:")
        body = client.post("/api/auth/register", data={
            "name": "Quota", "email": f"quota_{uuid.uuid4()}@example.com", "password": "a-long-password-123",
        }).json()
        res = client.get("/__test_caller", headers={"Authorization": f"Bearer {body['token']}"})
        assert res.json()["caller"] == f"user:{body['user_id']}"
    finally:
        app.router.routes = [r for r in app.router.routes if getattr(r, "path", "") != "/__test_caller"]
