# NeuraHire

A career toolkit for job seekers: resume scoring against a job description, an
AI resume editor, a voice mock interview, DSA practice, skill-gap learning
paths and an application tracker.

React (Vite) frontend, FastAPI backend, PostgreSQL in production (SQLite works
for local development and tests).

## Features

| Area | What it does | Main code |
|---|---|---|
| Resume analysis | Upload a PDF, optionally paste a job description, get ATS-style scores, matched/missing skills and suggestions. Works without an account (rate-limited). | `backend/app/routers/analyze_routes.py`, `backend/app/services/resume_scoring.py`, `frontend/src/components/UploadForm.jsx` |
| Resume Studio | Block-based resume editor with templates, AI bullet rewriting, JD tailoring and PDF export. **Currently gated:** `/resume-studio` shows an "under construction" page (see `frontend/src/App.jsx`). | `frontend/src/components/resumeStudio/`, `backend/app/routers/resume.py` |
| AI mock interview | Voice interview over a WebSocket: the candidate's resume and skills are given to an LLM interviewer, replies are spoken via ElevenLabs, and a scored report is saved at the end. | `backend/app/routers/interview_questions.py`, `frontend/src/pages/AIInterview.jsx` |
| Career profile | Score history, goals, weekly missions, streaks and achievements built from past analyses. | `backend/app/routers/profile_routes.py`, `frontend/src/pages/CareerProfile.jsx` |
| Opportunities & pipeline | Live job search (JSearch via OpenWebNinja), saved jobs on a Kanban board, per-job resume tailoring. | `backend/app/routers/pipeline_routes.py`, `backend/app/services/opportunity_service.py` |
| Skill gap | Missing skills for a target role, with learning resources. | `backend/app/routers/skill_gap_routes.py` |
| DSA practice | Problem set with an in-browser editor. Code runs in remote sandboxes (Wandbox/Piston), never on this server. | `backend/app/routers/dsa_routes.py`, `frontend/src/pages/dsa/` |
| Billing | Free/Pro/Premium plans with monthly AI credits, Stripe checkout and webhooks. Checkout can be switched off with `BILLING_ENABLED=false`. | `backend/app/routers/billing_routes.py`, `backend/app/utils/credit_gate.py` |

### How scoring works

Be clear about what the numbers are: resume-to-job matching is **TF-IDF cosine
similarity plus keyword and skill overlap**, adjusted by heuristics for
resume density, experience and role fit (`backend/app/services/similarity.py`).
Skills come from a hand-maintained role/skill dictionary
(`backend/app/services/role_database.py`). Market "demand" signals are static
data. When an LLM is configured, resume analysis asks the model for the scores
and uses the heuristic pipeline above only as a fallback. LLMs also write the
feedback, rewrites and interview. Ranking quality of the heuristic pipeline is
measured in [`docs/EVALUATION.md`](docs/EVALUATION.md). An embeddings-based
matcher exists in `backend/app/experimental/` but is not wired in; local
embeddings were evaluated and did not beat TF-IDF.

## Repository layout

```
backend/
  app/
    routers/       HTTP and WebSocket endpoints (mounted under /api)
    services/      scoring, LLM gateway, voice, job search, billing logic
    db/models.py   SQLAlchemy models (User and Report live in database.py)
    evaluation/    offline scoring benchmarks; reports go to docs/reports/
    experimental/  unreleased embeddings matcher
  alembic/         database migrations (the only way the schema changes)
  tests/           pytest suite
  start.sh         production entrypoint: migrate, then serve
frontend/
  src/pages/       routed pages (lazy-loaded)
  src/components/  UI components
  src/utils/apiClient.js   fetch wrapper with token refresh
  src/tests/       Vitest + Testing Library
docs/              architecture notes, tech debt, archived reports
agensi/            the resume scorer as an agent skill for Agensi (see agensi/README.md)
```

## Local development

Requirements: **Python 3.11** (numpy/scipy pins don't build on 3.12+) and **Node 20+** (22 recommended).

### Backend

```bash
cd backend
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # then add an AI key, e.g. GEMINI_API_KEY (free)
alembic upgrade head
uvicorn app.main:app --reload
```

The example settings run locally as they are: a SQLite database file in
`backend/`, development mode, billing off. On Windows (cmd), use `py -3.11 -m venv .venv`,
`.venv\Scripts\activate`, `copy .env.example .env` and `python -m uvicorn app.main:app --reload`.
The API runs on <http://127.0.0.1:8000> (interactive docs at `/docs`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend calls `VITE_API_BASE_URL` (default `http://127.0.0.1:8000`).
Optional: `VITE_SENTRY_DSN`.

## Configuration

All backend settings are environment variables, documented in
[`backend/.env.example`](backend/.env.example). The important ones:

| Variable | Notes |
|---|---|
| `DATABASE_URL` | Required. `postgres://`/`postgresql://` URLs are used with psycopg 3 automatically. |
| `JWT_SECRET_KEY` | Required when `ENVIRONMENT=production`; the server refuses to start without it. |
| `LLM_PROVIDER` | `openrouter` (default), `gemini` or `nvidia`, with `OPENROUTER_API_KEY` / `GEMINI_API_KEY` / `NVIDIA_API_KEY`. Gemini is the fallback provider. `mock` gives canned offline replies for local development. When no provider answers, AI features say they are unavailable (only the interview chat continues in a labelled offline mode). |
| `AI_DAILY_LIMIT_PER_USER` / `AI_DAILY_LIMIT_PER_GUEST` | Real AI calls one signed-in user (default 100) or one anonymous IP (default 20) may make per day, so nobody can use up a shared free quota alone. Resets at midnight Pacific; cached replies don't count; `0` turns the limit off. Over the limit, AI features answer 429 with the reason and resume scores still work. Current limits show at `/health/ai`. |
| `ELEVENLABS_API_KEY` | Interview voice. |
| `OPENWEBNINJA_API_KEY` | Live job search. Without it, opportunity search returns a clear "not configured" error. |
| `ADMIN_EMAILS` | Comma-separated admin accounts (beta feedback dashboard, limit bypass). |
| `TRUSTED_PROXY_HOPS` / `CLIENT_IP_HEADER` | How to find the real client IP for rate limiting behind a proxy. |
| `MAX_UPLOAD_MB` | Upload size cap (default 5). |
| `BILLING_ENABLED`, `STRIPE_*` | Stripe billing. |

## Database migrations

Alembic is the only thing that changes the schema; the app never creates or
alters tables at startup. After changing a model:

```bash
cd backend
alembic revision --autogenerate -m "describe the change"
# review the generated file, then
alembic upgrade head
```

CI runs `alembic check` and fails if the models and migrations disagree.
`start.sh` applies migrations on every deploy before starting the server.

## Tests and checks

```bash
cd backend && ruff check . && pytest
```

```bash
cd frontend && npm run lint && npm test && npm run build
```

The backend tests need `DATABASE_URL` (CI uses `sqlite:///./ci.db`); the test
database is built by running the migrations. External services (LLMs, job
search, voice) are stubbed, so tests run offline.

CI (`.github/workflows/ci.yml`) runs all of the above on pushes to `main` and on pull requests.

## Deployment

- **Backend:** deployed on Render (`backend/render.yaml`). Any host that can
  run `bash start.sh` from `backend/` with Python 3.11 works; `backend/Procfile`
  covers Procfile-based hosts.
  Set `ENVIRONMENT=production`, `JWT_SECRET_KEY`, `DATABASE_URL`,
  `ALLOWED_ORIGINS`/`FRONTEND_URL` and the API keys you use.
- **Frontend:** a static Vite build (`npm run build` → `dist/`) with SPA
  fallback routing. Configs exist for Vercel (`frontend/vercel.json`) and
  Netlify (`frontend/netlify.toml`). Set `VITE_API_BASE_URL` to the backend URL.

## Further reading

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): how a request flows through the system
- [`docs/TECH_DEBT.md`](docs/TECH_DEBT.md): known issues and planned work
- `docs/archive/`: historical design notes and reports (not maintained)
