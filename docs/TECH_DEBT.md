# Known issues and planned work

## Scoring
See `docs/EVALUATION.md` for measurements.
- The heuristic pipeline ranks worse than plain TF-IDF (pairwise 0.889 vs 0.937):
  the rules layered on TF-IDF cost accuracy.
- A keyword list with no experience outscores genuine junior candidates, because
  the ATS keyword component ignores the role-evidence check.
- The tone component is constant in practice; 10% of the score carries no signal.
- Role detection from job-description text is unreliable (used only when
  detection from the resume fails).
- The LLM scoring path (used whenever an LLM is configured) is not evaluated.
- The short-job-description penalty in `calculate_similarity` has no effect:
  later score floors lift short and full JDs to the same value
  (`tests/test_scoring_accuracy.py::test_short_jd_penalty_applied` is xfail).
- `app/experimental/semantic_matcher.py` (Gemini embeddings) is not wired in.
  Local embeddings were evaluated and did not beat TF-IDF on ranking.
- Market demand data (`market_intelligence_service.py`) is a hand-maintained
  snapshot, labelled as such in the UI.
- The Role Optimizer reads a signed-in user's latest stored resume. It only
  appears right after an upload, so that is the resume on screen, except when
  two tabs upload different resumes. Its LLM advice is not measured by the
  evaluation set.

## Code structure
- Very large files: `frontend/src/global.css` (~5.5k lines), `studio-v3.css`
  (~5.3k); `backend/app/services/similarity.py`, `role_database.py`.
- Stylesheets overlap: `global.css`, `design-system.css` and `enhancements.css`
  each restyle the same elements; AI Interview has two layered redesigns.
  Colours now come from `tokens.css`, but rules have not been deduplicated.
- About 40 components still carry CSS in inline `<style>` tags, and many JSX
  `style` objects use colour literals rather than tokens.

## Dependencies
- numpy 1.24 / scipy 1.10 pin Python to 3.11.
- `PyPDF2` is deprecated (PyMuPDF is also present); `python-jose` has known
  CVEs (consider PyJWT); `google-generativeai` is deprecated (`google-genai`).
- `passlib` and `bcrypt` are both listed; `@sentry/tracing@7` alongside `@sentry/react@10`.

## Database
- Databases created by the old startup code have unnamed foreign keys without
  `ON DELETE CASCADE`; `alembic check` reports these on such databases.
  Fixing them needs a table rebuild migration.
