<div align="center">

<img src="frontend/src/assets/neurahire-logo.png" alt="NeuraHire logo" width="112" height="112" />

# NeuraHire

**Career intelligence for job seekers.** Score your resume against the job you want, close the skill gaps,
rehearse with a voice AI interviewer and track every application in one place.

[![CI](https://github.com/Eahiya/neurahire-career-intelligence/actions/workflows/ci.yml/badge.svg)](https://github.com/Eahiya/neurahire-career-intelligence/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![Python 3.11](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite 7](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)

[**Open the app**](https://neurahire-career-intelligence.vercel.app) ·
[Features](#features) ·
[Architecture](#architecture) ·
[Quick start](#quick-start) ·
[Documentation](#documentation) ·
[Report a bug](https://github.com/Eahiya/neurahire-career-intelligence/issues)

</div>

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [How scoring works](#how-scoring-works)
- [Plans and credits](#plans-and-credits)
- [NeuraHire for AI agents](#neurahire-for-ai-agents)
- [Architecture](#architecture)
- [Technology](#technology)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Testing and quality](#testing-and-quality)
- [Deployment](#deployment)
- [Security and privacy](#security-and-privacy)
- [Repository layout](#repository-layout)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Overview

Job seekers send the same resume to dozens of roles and rarely learn why it
didn't land. NeuraHire puts a recruiter's first pass, a coach and a practice
interviewer in one workspace:

1. **Analyze.** Upload a resume and the job description. NeuraHire scores the
   match, shows which of the job's skills your resume proves and which it
   doesn't, and explains what to fix first.
2. **Improve.** Rewrite weak bullets, tailor the resume to a specific role
   and draft a cover letter with AI that works from the facts you gave it.
3. **Practice.** Run a spoken mock interview built from your own resume and
   get a scored report, or work through data-structures problems in the browser.
4. **Track.** Search live job listings, save them to a pipeline board and
   follow your scores over time on your career profile.

Resume analysis works without an account (rate-limited), so anyone can try it
in under a minute.

## Features

### Resume intelligence

| Capability | What you get |
|---|---|
| **Resume analysis** | Upload a PDF and, optionally, paste a job description. You get an ATS-style score, job relevance, skill match, matched and missing skills, readability, and prioritized suggestions. |
| **Role fit** | Detects the role your resume reads as, recommends roles it suits, and flags a mismatch with the job you're targeting. |
| **Recruiter simulation** | A simulated recruiter's first-pass reaction and the red flags most likely to get the resume rejected (Pro and Premium). |
| **AI rewrites** | Stronger bullets, achievement phrasing and tone changes, written from your own content. |
| **Cover letters** | Generated for a specific job and streamed as they're written, then refined with targeted rewrites. |
| **Role optimizer** | A personal guide for moving your resume toward a target role. |

### Interview and practice

| Capability | What you get |
|---|---|
| **AI mock interview** | A live voice interview over WebSocket. The interviewer is given your resume and skills, speaks through ElevenLabs (with a free edge-tts fallback so a session never goes silent), and saves a scored report at the end. |
| **DSA practice** | A problem set with an in-browser code editor. Code runs in remote sandboxes (Wandbox or a self-hosted Piston), never on NeuraHire's servers. |

### Career growth

| Capability | What you get |
|---|---|
| **Career profile** | Score history, goals, weekly missions, streaks and achievements built from your past analyses. |
| **Skill gap** | The skills missing for a target role, with learning resources for each. |
| **Opportunities and pipeline** | Live job search (JSearch via OpenWeb Ninja), saved jobs on a Kanban board, and per-job resume tailoring. |
| **Reports** | Every analysis saved to your account and downloadable as a PDF. |

### Platform

| Capability | What you get |
|---|---|
| **Accounts** | Email and password sign-in with JWT access and refresh tokens, password reset, and self-service account deletion. |
| **Billing** | Free, Pro and Premium plans with monthly credits, Stripe Checkout and webhooks. Billing can be switched off entirely for a free-only deployment. |
| **Resilient AI** | One gateway across Gemini, OpenRouter and NVIDIA with provider fallback, a circuit breaker, response caching and a per-person daily cap. `/health/ai` shows each provider's state. |

> **In progress:** Resume Studio, the block-based resume editor with templates
> and PDF export, is built but sits behind an "under construction" page while
> it is finished (see `frontend/src/App.jsx`).

## How scoring works

NeuraHire is explicit about what its numbers are and how well they work.

- **The scores you see are deterministic.** Resume-to-job matching is TF-IDF
  cosine similarity plus keyword and skill overlap, adjusted by rules for
  resume density, experience and role fit (`backend/app/services/similarity.py`).
  The ATS-style score weighs sections, job keywords, tech coverage and
  formatting (`backend/app/services/ats_score.py`). Skills come from a
  hand-maintained dictionary of about 4,600 skills across some 2,000 roles
  (`backend/app/services/role_database.py`).
- **AI writes the words, not the numbers.** When a language model is
  configured, it writes the analysis, suggestions, rewrites, cover letters and
  interview. Its own scores were measured and found poorly calibrated, so they
  are replaced with the deterministic scores (`SCORE_FIELDS` in
  `backend/app/services/resume_scoring.py`). Every response says which source
  produced its scores and its feedback.
- **The scoring is measured.** On a labelled set of 312 resume-job pairs across
  12 roles, from engineering to nursing and accounting, the pipeline ranks a
  strong candidate first for every job, orders the better-fitting of two
  resumes higher 89% of the time, and separates fits from unrelated pairs with
  an AUC of 0.98. The method, results and known weaknesses are in
  [`docs/EVALUATION.md`](docs/EVALUATION.md), and CI fails if quality drops.
- **When AI is unavailable, the product says so.** If no AI provider answers,
  AI features report that they are unavailable instead of showing made-up
  output. Scores still work.

## Plans and credits

AI features spend credits from a monthly allowance. Plans and costs are defined
in `backend/app/billing_plans.py`. The pricing page reads a mirror of that file,
and a test fails if the two disagree.

| | Free | Pro | Premium |
|---|---|---|---|
| Price | $0 | $19 / month or $190 / year | $49 / month or $490 / year |
| Monthly credits | 50 | 500 | Unlimited |
| Resume scan | 5 credits | 4 credits | 3 credits |
| Interview session | 15 credits | 12 credits | 8 credits |
| Cover letter | 5 credits | 4 credits | 3 credits |
| Role optimizer | 5 credits | 4 credits | 3 credits |
| AI rewrite | 3 credits | 2 credits | 1 credit |
| Recruiter simulation | Not included | 8 credits | 5 credits |

Credits are charged before an AI call and refunded automatically if it fails.
A fair-use daily limit (by default 100 AI calls per signed-in user and 20 per
anonymous visitor) protects the shared AI quota.

## NeuraHire for AI agents

The resume scorer is also packaged as an agent skill in the open SKILL.md
format, for Claude Code and other agents. It runs entirely on the user's
machine with Python's standard library: no account, API key or network access.
A test keeps it identical to the app's own scorer. See
[`agensi/README.md`](agensi/README.md).

```bash
python agensi/neurahire-resume-review/scripts/score_resume.py --resume resume.txt --job job.txt
```

## Architecture

```mermaid
flowchart LR
    U([Browser]) --> FE["React SPA<br/>Vercel"]
    FE -- "REST + WebSocket" --> API["FastAPI<br/>Render"]
    API --> DB[("PostgreSQL")]
    API --> GW{{"LLM gateway<br/>fallback · cache · daily cap"}}
    GW --> G[Gemini]
    GW --> OR[OpenRouter]
    GW --> NV[NVIDIA]
    API --> TTS["ElevenLabs<br/>edge-tts fallback"]
    API --> JS["JSearch<br/>job listings"]
    API --> SB["Wandbox / Piston<br/>code sandbox"]
    API --> ST["Stripe<br/>billing"]
```

- **Frontend:** a React single-page app with lazy-loaded routes, served as a
  static build. It talks to the API over REST, and over a WebSocket for the
  live interview.
- **API:** a FastAPI service mounted under `/api`. Routers hold the HTTP and
  WebSocket endpoints; services hold scoring, the LLM gateway, voice, job
  search and billing logic.
- **Data:** PostgreSQL in production and SQLite for local development and
  tests, through SQLAlchemy 2. Alembic migrations are the only way the schema
  changes.
- **AI:** every model call goes through one gateway
  (`backend/app/services/llm_gateway.py`). It picks the provider, falls back
  on failure, opens a circuit breaker on repeated errors, caches replies and
  enforces the daily limit.

A request-by-request walkthrough is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Technology

| Layer | Stack |
|---|---|
| Frontend | React 19, Vite 7, React Router 7, Framer Motion, Recharts, Sentry |
| Backend | Python 3.11, FastAPI, Uvicorn, SQLAlchemy 2, Alembic, scikit-learn, PyMuPDF |
| Data | PostgreSQL (production), SQLite (development and tests) |
| AI and voice | Gemini, OpenRouter, NVIDIA; ElevenLabs and edge-tts |
| Integrations | Stripe, JSearch (OpenWeb Ninja), Wandbox / Piston |
| Quality | pytest, Ruff, Vitest, Testing Library, ESLint, GitHub Actions |
| Hosting | Vercel (frontend), Render (backend) |

## Quick start

**Requirements:** Python 3.11 (the pinned numpy and scipy have no wheels for
3.12 and later) and Node.js 20 or later (22 recommended).

### 1. Clone

```bash
git clone https://github.com/Eahiya/neurahire-career-intelligence.git
cd neurahire-career-intelligence
```

### 2. Backend

<details open>
<summary><b>macOS / Linux</b></summary>

```bash
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env        # then add an AI key, e.g. GEMINI_API_KEY (free)
alembic upgrade head
uvicorn app.main:app --reload
```

</details>

<details>
<summary><b>Windows (Command Prompt)</b></summary>

```bat
cd backend
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements-dev.txt
copy .env.example .env
notepad .env
alembic upgrade head
python -m uvicorn app.main:app --reload
```

In Notepad, add your AI key (for example `GEMINI_API_KEY=...`) and save.

</details>

The example settings run locally as they are: a SQLite database file in
`backend/`, development mode and billing off. The API runs at
<http://127.0.0.1:8000>, with interactive docs at <http://127.0.0.1:8000/docs>.

A free Gemini key from [Google AI Studio](https://aistudio.google.com/apikey)
is enough for every AI feature. With no key at all, set `LLM_PROVIDER=mock`
for canned offline replies.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The frontend calls `VITE_API_BASE_URL`
(default `http://127.0.0.1:8000`).

## Configuration

All backend settings are environment variables, documented in
[`backend/.env.example`](backend/.env.example). The important ones:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Required. `postgres://` and `postgresql://` URLs use psycopg 3 automatically. |
| `ENVIRONMENT` | `development` locally, `production` on the server. |
| `JWT_SECRET_KEY` | Required in production; the server refuses to start without it. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. |
| `LLM_PROVIDER` | `gemini`, `openrouter` or `nvidia`, with `GEMINI_API_KEY`, `OPENROUTER_API_KEY` or `NVIDIA_API_KEY`. Gemini is also the fallback. `mock` gives canned offline replies. |
| `GEMINI_MODEL` | Defaults to `gemini-3.5-flash-lite`, which has the largest free daily allowance. |
| `AI_DAILY_LIMIT_PER_USER` / `AI_DAILY_LIMIT_PER_GUEST` | Real AI calls per signed-in user (default 100) or anonymous IP (default 20) per day. Resets at midnight Pacific; `0` turns the limit off. |
| `ELEVENLABS_API_KEY` | Interview voices. Without it, the free edge-tts voices are used. |
| `OPENWEBNINJA_API_KEY` | Live job search. Without it, the Opportunities page says search isn't configured. |
| `ALLOWED_ORIGINS` / `FRONTEND_URL` | The frontend's address in production, for CORS and Stripe redirects. |
| `ADMIN_EMAILS` | Comma-separated admin accounts. |
| `TRUSTED_PROXY_HOPS` / `CLIENT_IP_HEADER` | How to find the real client IP for rate limiting behind a proxy. |
| `MAX_UPLOAD_MB` | Upload size cap (default 5). |
| `BILLING_ENABLED`, `STRIPE_*` | Stripe billing. `False` runs a free-only deployment. |

Frontend: `VITE_API_BASE_URL` (the backend URL) and, optionally, `VITE_SENTRY_DSN`.

## Testing and quality

```bash
cd backend
ruff check .
pytest
```

```bash
cd frontend
npm run lint
npm test
npm run build
```

- The backend suite builds its test database by running the migrations and
  stubs every external service (AI providers, job search, voice), so it runs
  offline. It needs `DATABASE_URL`; CI uses `sqlite:///./ci.db`.
- CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs lint, tests
  and the build for both apps on every pull request and every push to `main`,
  plus `alembic check`, which fails if the models and migrations disagree.
- Guard tests keep copies in sync: the pricing page against the billing plans,
  and the agent skill against the backend scorer.

### Database migrations

Alembic is the only thing that changes the schema; the app never creates or
alters tables at startup. After changing a model:

```bash
cd backend
alembic revision --autogenerate -m "describe the change"
alembic upgrade head
```

Review the generated file before you commit it. `start.sh` applies migrations
on every deploy before the server starts.

## Deployment

| Part | Where | How |
|---|---|---|
| Backend | Render (`backend/render.yaml`) | Runs `bash start.sh` from `backend/`, which migrates and then serves. Any host with Python 3.11 works; `backend/Procfile` covers Procfile-based hosts. |
| Frontend | Vercel (`frontend/vercel.json`) | A static Vite build (`npm run build` → `dist/`) with SPA fallback routing. A Netlify config (`frontend/netlify.toml`) is included too. |

Production checklist:

- **Backend:** set `ENVIRONMENT=production`, `JWT_SECRET_KEY`, a PostgreSQL
  `DATABASE_URL`, `ALLOWED_ORIGINS`, `FRONTEND_URL` and the API keys you use.
- **Frontend:** set `VITE_API_BASE_URL` to the backend's URL.
- **Check:** after deploying, open these on the backend:
  - `/health` answers `200` only when the database is reachable, and `503` otherwise. Point an uptime monitor at it.
  - `/health/ai` shows each AI provider's state. Its `last_error` is one of `quota_exceeded`, `model_unavailable`, `billing_required` (the account needs billing or credits), `auth_failed` (the key was rejected), `timeout`, `empty_reply` or `error`.

## Security and privacy

- **Accounts:** passwords are hashed with bcrypt. Sessions use short-lived JWT
  access tokens with refresh tokens, and the server will not start in
  production without a signing secret.
- **Your data:** users can delete their account from their career profile.
  Deletion is password-confirmed and removes every record tied to the
  account, not just the login.
- **Abuse limits:** per-route rate limits, a per-person daily AI cap and an
  upload size cap. Resume text is treated as data: the analysis checks it for
  prompt-injection attempts.
- **Code execution:** practice code runs in remote sandboxes, never on
  NeuraHire's servers.
- **Secrets:** all credentials come from environment variables; `.env` files
  and local databases are gitignored.

Found a vulnerability? Please report it privately through
[GitHub security advisories](https://github.com/Eahiya/neurahire-career-intelligence/security/advisories/new)
instead of a public issue.

## Repository layout

```
backend/
  app/
    routers/       HTTP and WebSocket endpoints (mounted under /api)
    services/      scoring, LLM gateway, voice, job search, billing logic
    db/models.py   SQLAlchemy models (User and Report live in database.py)
    evaluation/    offline scoring benchmarks
    experimental/  unreleased embeddings matcher
  alembic/         database migrations (the only way the schema changes)
  tests/           pytest suite
  start.sh         production entrypoint: migrate, then serve
frontend/
  src/pages/       routed pages (lazy-loaded)
  src/components/  UI components
  src/utils/       API client with token refresh, helpers
  src/tests/       Vitest and Testing Library
agensi/            the resume scorer as an agent skill (see agensi/README.md)
docs/              architecture, evaluation, tech debt, archived reports
```

## Documentation

| Document | Contents |
|---|---|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How a request flows through the system |
| [`docs/EVALUATION.md`](docs/EVALUATION.md) | How scoring quality is measured, and the results |
| [`docs/TECH_DEBT.md`](docs/TECH_DEBT.md) | Known issues and planned work |
| [`agensi/README.md`](agensi/README.md) | The agent skill: build, test and publish |
| [`backend/.env.example`](backend/.env.example) | Every configuration setting |
| `docs/archive/` | Historical design notes and reports (not maintained) |

## Contributing

Contributions are welcome.

1. Open an [issue](https://github.com/Eahiya/neurahire-career-intelligence/issues)
   describing the bug or change before starting large work.
2. Fork the repository and create a branch from `main`.
3. Keep changes focused, add or update tests, and run the checks in
   [Testing and quality](#testing-and-quality).
4. If you change a model, include the Alembic migration.
5. Open a pull request explaining what changed and why. CI must pass before review.

## License

NeuraHire is released under the [MIT License](LICENSE).

<div align="center">
<sub>Built for people looking for their next role.</sub>
</div>
