# backend/tests/test_career_intelligence_routes.py
"""Streaming career-intelligence endpoints: auth, credits, SSE shape, prompt context."""
import json
import uuid

import pytest
from fastapi.testclient import TestClient

from app.database import SessionLocal, User
from app.db.models import CareerMemory
from app.main import app
from app.routers import career_intelligence_routes

client = TestClient(app)

OPPORTUNITY = {
    "title": "Senior AI Engineer",
    "company": "Acme",
    "required_skills": ["Python", "PyTorch", "LLMs"],
}


@pytest.fixture
def user_token():
    email = f"ci_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "CI User", "email": email, "password": "pw-123456"})
    token = client.post("/api/auth/login", data={"email": email, "password": "pw-123456"}).json()["token"]
    return email, token


@pytest.fixture
def fake_stream(monkeypatch):
    """Replace the LLM stream; set `chunks` before the request, read `prompts` after."""
    state = {"chunks": [], "prompts": []}

    async def generate_stream(prompt, **kwargs):
        state["prompts"].append(prompt)
        for chunk in state["chunks"]:
            yield chunk

    monkeypatch.setattr(career_intelligence_routes.llm_gateway, "generate_stream", generate_stream)
    return state


def sse_events(response):
    return [json.loads(line[len("data: "):]) for line in response.iter_lines() if line.startswith("data: ")]


def load_user(email):
    db = SessionLocal()
    try:
        return db.query(User).filter(User.email == email).first()
    finally:
        db.close()


def test_requires_login():
    res = client.post("/api/career-intelligence/opportunity-insight", json={"opportunity": OPPORTUNITY})
    assert res.status_code == 401


def test_opportunity_insight_streams_structured_result_and_charges_credits(user_token, fake_stream):
    email, token = user_token
    credits_before = load_user(email).ai_credits
    fake_stream["chunks"] = ['```json\n{"readiness": ', '"High"}\n```']

    with client.stream(
        "POST",
        "/api/career-intelligence/opportunity-insight",
        json={"opportunity": OPPORTUNITY},
        headers={"Authorization": f"Bearer {token}"},
    ) as res:
        assert res.status_code == 200
        events = sse_events(res)

    assert [e["chunk"] for e in events if "chunk" in e] == fake_stream["chunks"]
    assert events[-1] == {"result": {"readiness": "High"}, "done": True}
    assert "Senior AI Engineer" in fake_stream["prompts"][0]

    user = load_user(email)
    assert user.ai_credits < credits_before

    db = SessionLocal()
    try:
        memory = db.query(CareerMemory).filter(CareerMemory.user_id == user.id).first()
        assert "Senior AI Engineer at Acme" in memory.target_roles_history
    finally:
        db.close()


def test_opportunity_insight_reports_unparseable_model_output(user_token, fake_stream):
    _, token = user_token
    fake_stream["chunks"] = ["not json at all"]

    with client.stream(
        "POST",
        "/api/career-intelligence/opportunity-insight",
        json={"opportunity": OPPORTUNITY},
        headers={"Authorization": f"Bearer {token}"},
    ) as res:
        events = sse_events(res)

    assert events[-1]["done"] is True
    assert "error" in events[-1]


def test_ask_streams_answer_with_question_in_prompt(user_token, fake_stream):
    _, token = user_token
    fake_stream["chunks"] = ["Focus on ", "PyTorch projects."]

    with client.stream(
        "POST",
        "/api/career-intelligence/ask",
        json={"opportunity": OPPORTUNITY, "question": "Why is my match score low?", "match_score": 65},
        headers={"Authorization": f"Bearer {token}"},
    ) as res:
        assert res.status_code == 200
        events = sse_events(res)

    assert events[-1] == {"result": "Focus on PyTorch projects.", "done": True}
    prompt = fake_stream["prompts"][0]
    assert "Why is my match score low?" in prompt
    assert "65%" in prompt
