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


def test_gateway_raises_by_default(providers_down):
    with pytest.raises(LLMUnavailableError):
        asyncio.run(llm_gateway.generate("hello"))


def test_stream_raises_by_default(providers_down):
    async def consume():
        return [c async for c in llm_gateway.generate_stream("hello")]

    with pytest.raises(LLMUnavailableError):
        asyncio.run(consume())


def test_canned_text_only_when_allowed(providers_down):
    assert asyncio.run(llm_gateway.generate("hello", allow_mock=True))


def test_dsa_code_review_does_not_show_canned_text(providers_down):
    # Its prompt contains "summary", which used to return the resume-coach mock.
    from app.services.dsa_intelligence_service import generate_inline_code_review

    with pytest.raises(LLMUnavailableError):
        asyncio.run(generate_inline_code_review(code="print(1)", language="python",
                                                problem_title="t", problem_description="d"))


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


def test_ai_feedback_is_kept_but_scores_come_from_the_heuristics(monkeypatch):
    from app.services import llm_scoring_engine
    from app.services.resume_scoring import async_resume_scoring_pipeline, resume_scoring_pipeline

    async def inflated(resume_text, job_text):
        return {"final_score": 97, "ats_score": 99, "ai_score": 95, "similarity_score": 96,
                "suggestions": ["Lead with the payments API"], "missing_skills": ["kafka"]}

    monkeypatch.setattr(llm_scoring_engine, "analyze_resume_with_llm", inflated)
    resume = "=== SECTION: SKILLS ===\nPython, FastAPI"
    job = "Backend engineer: Python, FastAPI, Kafka."
    expected = resume_scoring_pipeline(resume, job)
    result = asyncio.run(async_resume_scoring_pipeline(resume, job))
    for field in ("final_score", "ats_score", "ai_score", "similarity_score"):
        assert result[field] == expected[field]
    assert result["suggestions"] == ["Lead with the payments API"]
    assert result["missing_skills"] == ["kafka"]
    assert result["score_source"] == "heuristic" and result["feedback_source"] == "ai"
