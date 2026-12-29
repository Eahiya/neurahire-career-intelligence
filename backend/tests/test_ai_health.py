"""/health/ai reports recent AI outcomes without calling a model or exposing errors."""
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.providers.base_provider import BaseLLMProvider
from app.services.llm_gateway import LLMGateway, LLMUnavailableError, classify_llm_error

client = TestClient(app)


class _Provider(BaseLLMProvider):
    def __init__(self, reply=None, error=None):
        self.api_key, self.default_model = "k", "test-model"
        self.reply, self.error = reply, error

    async def generate(self, prompt, system_instruction=None, temperature=0.7, model=None):
        if self.error:
            raise RuntimeError(self.error)
        return self.reply

    async def generate_stream(self, *a, **k):
        yield self.reply


def _gateway(*providers):
    g = LLMGateway()
    g.providers = list(providers)
    return g


def test_errors_are_reported_as_categories():
    assert classify_llm_error("429 You exceeded your current quota") == "quota_exceeded"
    assert classify_llm_error("404 models/x is no longer available to new users") == "model_unavailable"
    assert classify_llm_error("401 API key not valid") == "auth_failed"
    # Real production replies: the key is valid in both, the account can't pay.
    assert classify_llm_error(
        "403 The Gemini API free tier is not available for this project. To use the "
        "Gemini API, please set up billing to upgrade to the paid tier at "
        "https://aistudio.google.com/billing."
    ) == "billing_required"
    assert classify_llm_error(
        'OpenRouter API error: HTTP 402 - {"error":{"message":"This request\'s maximum '
        'cost exceeds your available credits. Add credits, or lower max_tokens."}}'
    ) == "billing_required"
    assert classify_llm_error("403 Permission denied on resource project") == "auth_failed"
    assert classify_llm_error("something odd") == "error"


@pytest.mark.asyncio
async def test_status_follows_the_latest_outcome():
    p = _Provider(error="404 model no longer available")
    g = _gateway(p)
    assert g.status()["status"] == "unknown"
    with pytest.raises(LLMUnavailableError):
        await g.generate("hi")
    s = g.status()
    assert s["status"] == "failing"
    assert s["providers"][0]["last_error"] == "model_unavailable"
    assert "no longer available" not in str(s)  # the raw message stays in the logs
    p.error, p.reply = None, "ok"
    await g.generate("hi")
    s = g.status()
    assert s["status"] == "ok" and s["providers"][0]["last_error"] is None


def test_a_provider_without_a_key_is_not_configured():
    p = _Provider(reply="ok")
    p.api_key = None
    assert _gateway(p).status()["status"] == "not_configured"


def test_endpoint_shape():
    body = client.get("/health/ai").json()
    assert set(body) == {"status", "provider", "providers", "daily_limits"}
    for p in body["providers"]:
        assert "api_key" not in p
