# backend/tests/conftest.py
"""Shared test fixtures."""
from datetime import date, timedelta
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config

# Build the test database the same way production is built: through the
# migrations. This runs at collection time, before any test module imports the app.
_BACKEND_DIR = Path(__file__).resolve().parents[1]
_alembic_cfg = Config(str(_BACKEND_DIR / "alembic.ini"))
_alembic_cfg.set_main_option("script_location", str(_BACKEND_DIR / "alembic"))
command.upgrade(_alembic_cfg, "head")


def days_from_today(days: int) -> str:
    """A YYYY-MM-DD date relative to today, so tests don't expire with the calendar."""
    return (date.today() + timedelta(days=days)).isoformat()


@pytest.fixture
def future_deadline() -> str:
    """A goal deadline comfortably in the future (not inside the 30-day "Behind" window)."""
    return days_from_today(180)


# Each fake listing: (title, company, required_skills)
_FAKE_LISTINGS = {
    "default": [
        ("{q}", "Acme Corp", ["Python", "SQL", "Docker"]),
        ("Senior {q}", "Globex", ["Python", "Kubernetes", "AWS"]),
        ("Junior {q}", "Initech", ["SQL"]),
    ],
}


@pytest.fixture
def fake_job_search(monkeypatch):
    """
    Replace the live job-search provider (JSearch) with a deterministic fake
    so opportunity tests never touch the network or need an API key.

    Returns the list of queries the code searched for, for assertions.
    """
    calls = []

    def _fake_fetch_live_jobs(query, location=None, remote_only=False, limit=15, date_posted="month"):
        calls.append(query)
        jobs = []
        for i, (title, company, skills) in enumerate(_FAKE_LISTINGS["default"]):
            title = title.format(q=query)
            jobs.append({
                "opportunity_id": f"fake_{query}_{i}",
                "title": title,
                "role": query,
                "company": company,
                "required_skills": skills,
                "difficulty": "Medium",
                "source": "FakeBoard",
                "type": "Full-time",
                "location": "Remote",
                "company_size": "Unknown",
                "salary": 0,
                "apply_url": f"https://jobs.example.com/{i}",
                "logo": "",
                "remote": True,
                "posted_at": "",
                "description_snippet": f"{title} at {company}",
                "job_description": f"{title} at {company}",
                "base_reason": f"Live {query} opening.",
            })
        return jobs[:limit]

    monkeypatch.setattr("app.services.opportunity_service.fetch_live_jobs", _fake_fetch_live_jobs)
    return calls
