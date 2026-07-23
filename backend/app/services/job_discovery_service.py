# backend/app/services/job_discovery_service.py
"""
Live job discovery via JSearch (OpenWeb Ninja direct API).

Fetches REAL job listings (aggregated from LinkedIn, Indeed, Glassdoor, etc.)
and normalizes them into the opportunity shape used by the scoring pipeline
and the frontend. No mock data.

Requires the OPENWEBNINJA_API_KEY env var (an OpenWeb Ninja API key, prefix
`ak_`). When the key is absent, callers get a JobSearchNotConfigured error so
the UI can prompt for configuration instead of showing fake jobs.
"""
import re
import time
import logging
import httpx

from app.config import settings

logger = logging.getLogger("neurahire")

# --- Simple in-memory TTL cache to conserve the API request quota. ---
_CACHE: dict = {}
_CACHE_TTL_SECONDS = 30 * 60  # 30 minutes


class JobSearchNotConfigured(Exception):
    """Raised when OPENWEBNINJA_API_KEY is not set."""


class JobSearchError(Exception):
    """Raised when the upstream job API fails."""


# A curated vocabulary used to extract required skills from job text, since
# JSearch's structured `job_required_skills` field is frequently null. This
# feeds the skill-overlap match scoring in opportunity_service.
SKILL_VOCAB = [
    # Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "golang",
    "rust", "ruby", "php", "swift", "kotlin", "scala", "matlab", "sql",
    "bash", "shell", "dart", "objective-c", "perl", "elixir",
    # Web / frontend
    "react", "react native", "next.js", "nextjs", "vue", "angular", "svelte",
    "redux", "html", "css", "sass", "tailwind", "webpack", "vite",
    # Backend / frameworks
    "node.js", "nodejs", "express", "django", "flask", "fastapi", "spring",
    "spring boot", ".net", "rails", "laravel", "graphql", "rest", "grpc",
    "microservices",
    # Data / ML / AI
    "machine learning", "deep learning", "nlp", "computer vision", "pytorch",
    "tensorflow", "keras", "scikit-learn", "pandas", "numpy", "spark",
    "hadoop", "airflow", "dbt", "tableau", "power bi", "looker", "etl",
    "data engineering", "data science", "llm", "generative ai", "langchain",
    "hugging face", "openai",
    # Cloud / DevOps
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "terraform",
    "ansible", "jenkins", "ci/cd", "github actions", "gitlab", "linux",
    "serverless", "lambda", "cloudformation", "helm", "prometheus", "grafana",
    # Databases
    "postgresql", "postgres", "mysql", "mongodb", "redis", "elasticsearch",
    "dynamodb", "cassandra", "snowflake", "bigquery", "sqlite",
    # Practices / other
    "git", "agile", "scrum", "jira", "unit testing", "tdd", "system design",
    "distributed systems", "figma", "ui/ux", "product management",
]


# Pre-compile a token-boundary matcher per skill so "r" doesn't match inside
# "developer" and "sql" doesn't match inside "postgresql", while still allowing
# tokens with symbols like c++, c#, .net, node.js, ci/cd.
_BOUNDARY = r"[a-z0-9+#./]"
_SKILL_PATTERNS = [
    (skill, re.compile(rf"(?<!{_BOUNDARY}){re.escape(skill)}(?!{_BOUNDARY})"))
    for skill in SKILL_VOCAB
]


def _extract_skills(text: str, structured_skills=None, limit: int = 8) -> list:
    """Return a de-duplicated list of skills found in the job text (token-bounded)."""
    found = []
    seen = set()

    def _add(skill):
        key = skill.strip().lower()
        if key and key not in seen:
            seen.add(key)
            found.append(skill.strip())

    # Prefer the API's structured skills when present.
    for s in (structured_skills or []):
        if s:
            _add(s)

    haystack = (text or "").lower()
    for skill, pattern in _SKILL_PATTERNS:
        if pattern.search(haystack):
            _add(skill)
        if len(found) >= limit:
            break

    return found[:limit]


def _derive_difficulty(job: dict) -> str:
    """Map JSearch experience requirements to an Easy/Medium/Hard label."""
    exp = job.get("job_required_experience") or {}
    months = exp.get("required_experience_in_months")
    title = (job.get("job_title") or "").lower()
    if any(w in title for w in ("senior", "lead", "principal", "staff", "architect")):
        return "Hard"
    if any(w in title for w in ("junior", "intern", "entry", "associate", "graduate")):
        return "Easy"
    if isinstance(months, int):
        if months >= 60:
            return "Hard"
        if months <= 12:
            return "Easy"
    return "Medium"


def _location_str(job: dict) -> str:
    if job.get("job_is_remote"):
        return "Remote"
    parts = [job.get("job_city"), job.get("job_state"), job.get("job_country")]
    loc = ", ".join([p for p in parts if p])
    return loc or "Not specified"


def _normalize(job: dict, role_label: str) -> dict:
    """Convert a raw JSearch job into the internal opportunity shape."""
    highlights = job.get("job_highlights") or {}
    qualifications = " ".join(highlights.get("Qualifications") or [])
    text = " ".join([
        job.get("job_title") or "",
        job.get("job_description") or "",
        qualifications,
    ])
    required_skills = _extract_skills(text, job.get("job_required_skills"))

    salary = job.get("job_max_salary") or job.get("job_min_salary") or 0
    try:
        salary = int(salary) if salary else 0
    except (TypeError, ValueError):
        salary = 0

    desc = (job.get("job_description") or "").strip().replace("\n", " ")
    snippet = (desc[:280] + "…") if len(desc) > 280 else desc

    return {
        "opportunity_id": job.get("job_id") or f"jsearch_{hash(job.get('job_apply_link', ''))}",
        "title": job.get("job_title") or "Untitled role",
        "role": role_label,
        "company": job.get("employer_name") or "Unknown company",
        "required_skills": required_skills,
        "difficulty": _derive_difficulty(job),
        "source": job.get("job_publisher") or "JSearch",
        "type": (job.get("job_employment_type") or "Full-time").replace("_", " ").title(),
        "location": _location_str(job),
        "company_size": "Unknown",
        "salary": salary,
        "apply_url": job.get("job_apply_link") or "",
        "logo": job.get("employer_logo") or "",
        "remote": bool(job.get("job_is_remote")),
        "posted_at": job.get("job_posted_at_datetime_utc") or "",
        "description_snippet": snippet,
        "job_description": desc,
        "base_reason": f"Live {role_label or 'role'} opening sourced from {job.get('job_publisher') or 'the job market'}.",
    }


def fetch_live_jobs(
    query: str,
    location: str = None,
    remote_only: bool = False,
    limit: int = 15,
    date_posted: str = "month",
) -> list:
    """
    Fetch and normalize live jobs for a query. Cached in-memory for
    _CACHE_TTL_SECONDS. Raises JobSearchNotConfigured / JobSearchError.
    """
    if not settings.OPENWEBNINJA_API_KEY:
        raise JobSearchNotConfigured(
            "Live job search is not configured. Set the OPENWEBNINJA_API_KEY "
            "environment variable (your OpenWeb Ninja API key) to enable it."
        )

    q = (query or "").strip()
    if not q:
        raise JobSearchError("A search query is required.")

    full_query = f"{q} in {location}".strip() if location else q
    cache_key = (full_query.lower(), remote_only, limit, date_posted)
    now = time.time()

    cached = _CACHE.get(cache_key)
    if cached and (now - cached["ts"] < _CACHE_TTL_SECONDS):
        return cached["data"]

    params = {
        "query": full_query,
        "num_pages": "1",
        "date_posted": date_posted,
    }
    if remote_only:
        params["work_from_home"] = "true"

    headers = {"X-API-Key": settings.OPENWEBNINJA_API_KEY}

    try:
        # JSearch aggregates many boards and can take 10-20s; give it room.
        with httpx.Client(timeout=30.0) as client:
            resp = client.get(settings.JSEARCH_URL, params=params, headers=headers)
        resp.raise_for_status()
        payload = resp.json()
    except httpx.HTTPStatusError as e:
        logger.error(f"JSearch HTTP error {e.response.status_code}: {e.response.text[:200]}")
        raise JobSearchError(f"Job search provider returned {e.response.status_code}.")
    except Exception as e:
        logger.error(f"JSearch request failed: {e}")
        raise JobSearchError("Could not reach the job search provider.")

    # OpenWeb Ninja search-v2 returns {"data": {"jobs": [...]}}; older/RapidAPI
    # shape returns {"data": [...]}. Handle both.
    data = payload.get("data")
    raw_jobs = data.get("jobs") if isinstance(data, dict) else (data or [])
    raw_jobs = raw_jobs or []
    role_label = q
    normalized = [_normalize(j, role_label) for j in raw_jobs[:limit]]

    _CACHE[cache_key] = {"ts": now, "data": normalized}
    return normalized
