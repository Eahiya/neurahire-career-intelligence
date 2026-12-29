# ==========================================================
# NeuraHire Backend — Resume Version Intelligence
# + Recruiter Rejection + Role Mismatch + Resume Risk
# SAFE + Backward Compatible
# ==========================================================

import os, sys
import logging

logging.basicConfig(
    level=logging.INFO,
    format='{"time": "%(asctime)s", "level": "%(levelname)s", "logger": "%(name)s", "message": "%(message)s"}',
)
logger = logging.getLogger("neurahire")

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import time
import uuid
from dotenv import load_dotenv

# ==========================================
# ENV / PATHS
# ==========================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(BASE_DIR)
ENV_PATH = os.path.join(PARENT_DIR, ".env")

if os.path.exists(ENV_PATH):
    load_dotenv(ENV_PATH)

if BASE_DIR not in sys.path:
    sys.path.append(BASE_DIR)
    sys.path.append(PARENT_DIR)

# ==========================================
# INTERNAL IMPORTS
# ==========================================
from app.database import SessionLocal
from app.api.index import api_router


# ==========================================
# FASTAPI INIT
# ==========================================
# The schema is managed only by Alembic: run `alembic upgrade head` before
# starting the server (start.sh does this).


from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from app.limiter_config import limiter
from slowapi import _rate_limit_exceeded_handler

from contextlib import asynccontextmanager


def seed_reference_data():
    """Insert the canonical DSA problems if they are missing (idempotent)."""
    from app.services.dsa_seed_service import seed_problems

    db = SessionLocal()
    try:
        seed_problems(db)
    except Exception as e:
        logger.error(f"DSA seed skipped ({e}). Has `alembic upgrade head` been run?")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    seed_reference_data()
    yield


app = FastAPI(title="NeuraHire AI Backend", version="4.4", lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)


# ==========================================
# GLOBAL ERROR HANDLER & TRACING MIDDLEWARE
# ==========================================
from app.limiter_config import rate_limit_key
from app.services.llm_gateway import AIQuotaExceededError, LLMUnavailableError
from app.services.ai_quota import set_caller as ai_quota_set_caller


@app.middleware("http")
async def structured_logging_middleware(request: Request, call_next):
    request_id = str(uuid.uuid4())
    start_time = time.time()
    
    # Attach to request state for downstream use
    request.state.request_id = request_id
    # Who any AI calls in this request count against (see ai_quota).
    ai_quota_set_caller(rate_limit_key(request))
    
    logger.info(f"API REQ [{request_id}] - {request.method} {request.url.path}")
    
    try:
        response = await call_next(request)
        process_time = time.time() - start_time
        logger.info(f"API RES [{request_id}] - {request.method} {request.url.path} - {response.status_code} - {process_time:.3f}s")
        response.headers["X-Request-ID"] = request_id
        return response
    except Exception as exc:
        process_time = time.time() - start_time
        logger.error(f"API EXCEPTION [{request_id}] - {request.method} {request.url.path} - Failed in {process_time:.3f}s: {exc}", exc_info=True)
        raise

@app.exception_handler(LLMUnavailableError)
async def llm_unavailable_handler(request: Request, exc: LLMUnavailableError):
    # The message is written for users ("AI is temporarily unavailable" or
    # "You've reached today's AI limit"), so show it rather than a 500.
    code = 429 if isinstance(exc, AIQuotaExceededError) else 503
    return JSONResponse(status_code=code, content={"detail": str(exc)})


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    req_id = getattr(request.state, "request_id", "unknown")
    logger.error(f"Unhandled error [{req_id}]: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "message": "An internal server error occurred.",
            "detail": str(exc) if settings.DEBUG else None
        }
    )

from app.config import settings

# ==========================================
# CORS
# ==========================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# CENTRALIZED LLM CONFIG
# ==========================================
from app.services.llm_gateway import llm_gateway
logger.info(f"🚀 LLM Gateway initialized. Active Provider: {llm_gateway.provider_name.upper()}")

# ==========================================
# OPENROUTER CONFIG
# ==========================================
OPENROUTER_API_KEY = settings.OPENROUTER_API_KEY
OPENROUTER_MODEL = settings.OPENROUTER_MODEL

if OPENROUTER_API_KEY:
    logger.info("✅ OpenRouter API key configured")
else:
    logger.warning("❌ Missing OPENROUTER_API_KEY in environment variables")

# ==========================================
# ROOT & HEALTH
# ==========================================
@app.get("/")
@app.head("/")  # Render's health checker probes with HEAD — avoid 405 noise
def root():
    return {"message": "🚀 NeuraHire backend is running!"}

@app.get("/health")
def health_check():
    """Readiness: the server is up and can reach its database. 503 when the
    database can't be reached, so uptime monitors see an outage that only
    shows up as failed logins otherwise. The error is logged, never returned:
    driver messages can name hosts. Render's own liveness probe is HEAD /."""
    from sqlalchemy import text
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
    except Exception as exc:
        logger.error(f"Health check: database unreachable ({type(exc).__name__}: {exc})")
        return JSONResponse(status_code=503, content={"status": "unhealthy", "database": "unreachable"})
    finally:
        db.close()
    return {"status": "healthy", "database": "ok"}


@app.get("/health/ai")
def ai_health_check():
    """Whether the AI provider has been answering. Built from recent real calls
    only (no model is called here, so it costs no quota). 'failing' means the
    most recent call to every configured provider failed; 'unknown' means no
    AI call has happened since the last restart."""
    from app.services.llm_gateway import llm_gateway
    return llm_gateway.status()

# ==========================================
# DB SESSION
# ==========================================
def get_db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==========================================
# ROUTERS
# ==========================================
app.include_router(api_router, prefix="/api")

logger.info("✅ Version + Rejection + Role Mismatch + Risk ENABLED")

