# Technical Debt - NeuraHire

## Known Issues
- SQLite used in production-style environment (Migration planned).
- Frontend lacks automated test suite.
- Analysis pipeline is synchronous; could benefit from background tasks (Celery/Redis).
- Missing Pydantic validation on some `Form` based endpoints.

## Pending Cleanup
- Unused imports in multiple files.
- Duplicate logic in resume parsing/scoring.
- Incomplete routes (health check, etc).
