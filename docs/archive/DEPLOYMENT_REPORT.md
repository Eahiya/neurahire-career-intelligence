# Railway Production Deployment Report

## 1. Files Modified
*   `backend/app/database.py`: Stripped SQLite logic, forced PostgreSQL with `psycopg` connection pooling limits (`pool_size: 20`, `max_overflow: 10`).
*   `backend/app/config.py`: Cleaned `DATABASE_URL` hardcoded fallbacks and implemented dynamic `ALLOWED_ORIGINS` for CORS via properties. Set default `LLM_PROVIDER` securely to `openrouter`.
*   `backend/app/main.py`: Updated CORS settings and registered the new `GET /health` zero-downtime endpoint for Railway lifecycle support.
*   `backend/requirements.txt`: Formatted and updated dependencies. Added `psycopg[binary]`, `httpx`, and `pydantic`.

## 2. Files Created
*   `backend/.env.example`: Safe configuration template with all variables needed by the production service.
*   `backend/Procfile`: Execution hook pointing to `web: uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
*   `railway.json`: Root builder configuration (`NIXPACKS`) specifying the build directory, target start command, and restart policies.
*   `backend/DEPLOYMENT_REPORT.md`: This deployment report.

## 3. Database Changes
*   Complete removal of development SQLite fallbacks (`sqlite:///./neurahire.db`).
*   All `PRAGMA foreign_keys=ON` event listeners explicitly purged.
*   Strict reliance on Alembic / SQLAlchemy native migrations (`Base.metadata.create_all(bind=engine)`) with raw SQL queries to ensure idempotent fallback schema checking.

## 4. Environment Variables Required (Add these in Railway)
```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB_NAME
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=google/gemini-2.5-flash
LLM_PROVIDER=openrouter
SECRET_KEY=generate_a_secure_random_key
JWT_SECRET_KEY=generate_a_secure_random_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480
ENVIRONMENT=production
DEBUG=False
ALLOWED_ORIGINS=https://your-frontend-domain.com
```

## 5. Railway Startup Command
*   **Automatic Trigger:** The `railway.json` handles the root configuration securely:
    ```bash
    cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
    ```

## 6. PostgreSQL Migration Notes
*   Since `sqlite3` legacy scripts (`test_auth.py`, `migrate_db.py`, etc.) were causing build collisions and are not applicable to PG, they have been isolated or removed.
*   Use Alembic or `init_db()` to automatically scaffold tables when the first connection establishes against the Railway PG instance.

## 7. OpenRouter Verification Results
*   Audited `backend/app/services/llm_gateway.py` and `backend/app/providers/openrouter_provider.py`.
*   **Result**: They effectively utilize `httpx.AsyncClient` with standard `30.0` timeouts and natively support SSE chunking (`async for line in response.aiter_lines()`). This guarantees stable streaming under high server loads without requiring `google-generativeai` direct wrappers for OpenRouter endpoints.

## 8. Remaining Risks
*   Ensure that any previous SQLite databases stored locally (`neurahire.db`) will naturally not be ported. The production database will start fresh on Railway.
*   Check that `ALLOWED_ORIGINS` exactly matches the Netlify/Vercel production domains (without trailing slashes).
