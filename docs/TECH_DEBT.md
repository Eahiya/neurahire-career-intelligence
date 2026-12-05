# Known issues and planned work

## Scoring
- The short-job-description penalty in `calculate_similarity` has no effect:
  later score floors lift short and full JDs to the same value
  (`tests/test_scoring_accuracy.py::test_short_jd_penalty_applied` is xfail).
- Matching is TF-IDF + keyword overlap; the embeddings matcher in
  `app/experimental/` is not wired in, and there is no labelled evaluation set.
- Market demand signals are static data.

## Code structure
- Very large files: `frontend/src/styles/global.css` (~5.6k lines),
  `studio-v3.css`, `CareerProfile.jsx`, `TargetRoleOptimizer.jsx`, `Navbar.jsx`;
  `backend/app/services/similarity.py`, `role_database.py`.
- ~15 stylesheets plus Tailwind with overlapping redesigns.
- 12 `react-hooks/exhaustive-deps` warnings; fixing them changes when screens
  refetch, so each needs a test.
- Heavy bundles (Excalidraw, Monaco, pdf.js) should only load on the pages that use them.

## Dependencies
- numpy 1.24 / scipy 1.10 pin Python to 3.11.
- `PyPDF2` is deprecated (PyMuPDF is also present); `python-jose` has known
  CVEs (consider PyJWT); `google-generativeai` is deprecated (`google-genai`).
- `passlib` and `bcrypt` are both listed; `@sentry/tracing@7` alongside `@sentry/react@10`.

## Database
- Databases created by the old startup code have unnamed foreign keys without
  `ON DELETE CASCADE`; `alembic check` reports these on such databases.
  Fixing them needs a table rebuild migration.
