"""When no real LLM answers, features that parse its reply must use their own
fallback, not the gateway's canned offline text."""
import asyncio

import pytest

from app.services.llm_gateway import LLMUnavailableError, llm_gateway


class _DeadProvider:
    default_model = "dead"

    async def generate(self, **kwargs):
        raise RuntimeError("401: API key expired")


@pytest.fixture
def providers_down(monkeypatch):
    monkeypatch.setattr(llm_gateway, "providers", [_DeadProvider()])


def test_gateway_still_returns_canned_text_by_default(providers_down):
    assert asyncio.run(llm_gateway.generate("hello"))


def test_gateway_raises_when_mock_is_refused(providers_down):
    with pytest.raises(LLMUnavailableError):
        asyncio.run(llm_gateway.generate("hello", allow_mock=False))


def test_scoring_falls_back_to_heuristics_not_a_zero(providers_down):
    from app.services.resume_scoring import async_resume_scoring_pipeline, resume_scoring_pipeline

    # "summary" used to make the offline reply parse as a score of 0.
    resume = (
        "=== SECTION: SUMMARY ===\nProfessional summary: backend engineer.\n"
        "=== SECTION: EXPERIENCE ===\nBuilt Python APIs with FastAPI and PostgreSQL for 6 years.\n"
        "=== SECTION: SKILLS ===\nPython, FastAPI, PostgreSQL, Docker"
    )
    job = "Backend engineer: Python, FastAPI, PostgreSQL, Docker."
    result = asyncio.run(async_resume_scoring_pipeline(resume, job))
    assert result["final_score"] == resume_scoring_pipeline(resume, job)["final_score"]
    assert result["final_score"] > 0
