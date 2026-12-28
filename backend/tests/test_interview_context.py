# backend/tests/test_interview_context.py
"""The live interview must actually use the resume/skills the candidate opts to share."""
import json
import uuid

from fastapi.testclient import TestClient

from app.main import app
from app.routers import interview_questions
from app.routers.interview_questions import _condense_resume

client = TestClient(app)


def test_condense_resume_handles_missing_or_malformed_data():
    assert _condense_resume(None) == ""
    assert _condense_resume({}) == ""
    assert _condense_resume({"experience": "not-a-list", "skills": "nope"}) == ""


def test_condense_resume_keeps_key_facts_compact():
    resume = {
        "summary": "Machine learning engineer",
        "skills": ["Python", "PyTorch"],
        "experience": [
            {"title": "ML Engineer", "company": "Acme", "bullets": ["b1", "b2", "b3"]},
            "junk-entry",
        ],
    }
    condensed = json.loads(_condense_resume(resume))
    assert condensed["skills"] == ["Python", "PyTorch"]
    assert condensed["experience"] == [{"title": "ML Engineer", "company": "Acme", "bullets": ["b1", "b2"]}]


def test_live_interview_init_prompt_includes_resume_and_skills(monkeypatch):
    email = f"iv_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Interviewee", "email": email, "password": "pw-123456"})
    token = client.post("/api/auth/login", data={"email": email, "password": "pw-123456"}).json()["token"]

    prompts = []

    async def fake_generate(prompt, **kwargs):
        prompts.append(prompt)
        return '{"recruiter_fact_sheet": "facts", "message": "Hi there", "mood": "neutral"}'

    class _SilentVoice:
        async def synthesize_stream(self, text, persona):
            if False:
                yield b""

    monkeypatch.setattr(interview_questions.llm_gateway, "generate", fake_generate)
    monkeypatch.setattr("app.services.voice.provider_factory.get_voice_provider", lambda: _SilentVoice())

    with client.websocket_connect("/api/interview/live") as ws:
        ws.send_json({
            "type": "init",
            "token": token,
            "payload": {
                "role": "ML Engineer",
                "skills": ["PyTorch", "Kubernetes"],
                "resume_data": {
                    "summary": "Built recommendation systems at scale",
                    "experience": [{"title": "Senior MLE", "company": "Globex", "bullets": ["Cut latency 40%"]}],
                },
            },
        })
        assert ws.receive_json()["type"] == "init_response"
        assert ws.receive_json()["type"] == "done"

    assert len(prompts) == 1
    prompt = prompts[0]
    assert "PyTorch, Kubernetes" in prompt
    assert "Built recommendation systems at scale" in prompt
    assert "Globex" in prompt
