# Architecture

## Request flow

```
Browser (React SPA, frontend/)
  │  fetch / SSE via src/utils/apiClient.js (Bearer token, auto-refresh on 401)
  │  WebSocket /api/interview/live (token sent in the first message)
  ▼
FastAPI (backend/app/main.py)
  ├─ middleware: request id + structured logging, slowapi rate limits, CORS
  ├─ routers/ (mounted under /api by app/api/index.py)
  │    auth → JWT access/refresh/reset tokens bound to the password hash (app/auth.py)
  │    credit_gate → per-feature AI credit charge by plan (app/utils/credit_gate.py)
  ├─ services/
  │    resume_parser → PDF text (PyMuPDF / PyPDF2)
  │    similarity, ats_score, resume_scoring → deterministic scores (TF-IDF + heuristics)
  │    llm_gateway → OpenRouter / NVIDIA / Gemini with fallback; streaming support
  │    voice/ → ElevenLabs TTS for the interview
  │    opportunity_service → JSearch (OpenWebNinja) live job search
  │    billing_service → Stripe checkout + webhooks
  │    dsa_execution_service → remote code sandboxes (Wandbox/Piston)
  └─ SQLAlchemy (app/database.py, app/db/models.py) → PostgreSQL / SQLite
```

## Key decisions

- **Scoring has two paths.** When an LLM is configured, resume analysis
  (`async_resume_scoring_pipeline`) asks the model for the scores. If the model
  is unavailable or fails, the deterministic heuristic pipeline
  (`resume_scoring_pipeline`, built on `services/similarity.py`) produces them.
  The heuristic path is measured by the matching evaluation (`docs/EVALUATION.md`)
  and gated in CI. The LLM path is not measured yet. The Role Optimizer tailors
  its guide to the user's resume: the stored resume text for signed-in users,
  otherwise the skills the client's analysis found. Which keywords the resume
  already has is checked in code, not taken from the model. It gives advice,
  not a fit score.
  LLMs also write feedback, rewrite bullets, tailor resumes and run the
  interview.
- **Schema changes only through Alembic.** `start.sh` runs `alembic upgrade head`
  before the server starts; the app itself never creates or alters tables.
  Revision `a1f0c0de0001` is a consolidated baseline that also repairs databases
  created by the old startup code.
- **Auth.** Access tokens (8 h by default, `ACCESS_TOKEN_EXPIRE_MINUTES`) plus refresh tokens. Every token carries
  a fingerprint of the user's password hash, so changing or resetting the
  password revokes all sessions; reset tokens are single-use.
- **Abuse and cost control.** Paid AI features require login. Anonymous
  endpoints (homepage analysis, role optimizer, cover letter) have stricter
  per-IP limits. Uploads and text fields have size caps
  (`utils/request_limits.py`). Rate-limit keys use the real client IP behind
  the configured number of proxy hops (`limiter_config.py`).
- **Frontend.** Every route is lazy-loaded (`src/App.jsx`); auth state lives in
  `src/context/AuthContext.jsx`; Resume Studio state in
  `src/context/ResumeStudioContext.jsx`.
- **Styling.** `src/styles/tokens.css` loads first and is the single source of
  design tokens: a Tailwind-named palette (`--indigo-500`, plus `-rgb` channel
  forms for tints: `rgb(var(--indigo-500-rgb) / 0.25)`) and semantic tokens
  (`--color-primary`, `--color-danger`, `--text-1`…`--text-5`, `--border`,
  spacing, type, radius, shadow, motion). Use semantic tokens in new CSS.
  Page-specific sets (`--dsa-*`, `--rs-*`, `--aii-*`, `--doc-*`) build on them.
  Component styles live in a stylesheet next to the component, not in
  `<style>` tags. `var()` works in JSX `style` props but not in SVG
  attributes, canvas or chart colour props.
