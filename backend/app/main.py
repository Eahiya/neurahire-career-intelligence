# ==========================================================
# NeuraHire Backend — Resume Version Intelligence
# + Recruiter Rejection + Role Mismatch + Resume Risk
# SAFE + Backward Compatible
# ==========================================================

import os, sys, tempfile, hashlib
from datetime import datetime, timezone
from typing import Optional
import logging

logging.basicConfig(
    level=logging.INFO,
    format='{"time": "%(asctime)s", "level": "%(levelname)s", "logger": "%(name)s", "message": "%(message)s"}',
)
logger = logging.getLogger("neurahire")

from fastapi import FastAPI, UploadFile, Form, Depends, Header, HTTPException, Request, Response
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import time
import uuid
from sqlalchemy.orm import Session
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
from app.database import SessionLocal, init_db, User
from app.auth import decode_access_token
from app.db.models import AnalysisHistory
from app.api.index import api_router

from app.services.resume_scoring import resume_scoring_pipeline
from app.services.resume_parser import extract_text_from_pdf
from app.services.role_recommender import recommend_roles

# ==========================================
# FASTAPI INIT
# ==========================================
init_db()

def run_auto_migrations():
    from app.database import engine
    from sqlalchemy import text
    import logging
    log = logging.getLogger("neurahire")
    
    commands = [
        "ALTER TABLE users ADD COLUMN subscription_tier VARCHAR DEFAULT 'free' NOT NULL",
        "ALTER TABLE users ADD COLUMN ai_credits INTEGER DEFAULT 100 NOT NULL",
        "ALTER TABLE career_memories ADD COLUMN target_companies JSON",
        "ALTER TABLE career_memories ADD COLUMN recurring_weaknesses JSON",
        "ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR",
        "ALTER TABLE users ADD COLUMN subscription_id VARCHAR",
        "ALTER TABLE users ADD COLUMN subscription_status VARCHAR",
        "ALTER TABLE users ADD COLUMN subscription_expires_at TIMESTAMP",
        "ALTER TABLE users ADD COLUMN billing_cycle_start TIMESTAMP",
        "ALTER TABLE users ADD COLUMN plan_monthly_credits INTEGER DEFAULT 100",
        "ALTER TABLE users ADD COLUMN credits_reset_at TIMESTAMP",
        # Application pipeline (Kanban) + auto-tailoring
        "ALTER TABLE opportunity_trackers ADD COLUMN job_url VARCHAR",
        "ALTER TABLE opportunity_trackers ADD COLUMN job_description TEXT",
        "ALTER TABLE opportunity_trackers ADD COLUMN tailored JSON",
        # DSA checklist sync
        "ALTER TABLE dsa_profiles ADD COLUMN checklist_solved JSON",
        # Connected accounts
        "ALTER TABLE candidate_profiles ADD COLUMN github_username VARCHAR",
        "ALTER TABLE candidate_profiles ADD COLUMN leetcode_username VARCHAR",
    ]
    try:
        for cmd in commands:
            try:
                with engine.connect() as conn:
                    conn.execute(text(cmd))
                    conn.commit()
            except Exception as e:
                log.info(f"Migration stmt skipped (likely already exists): {e}")
    except Exception as e:
        log.warning(f"Auto-migration skipped: {e}")

run_auto_migrations()

# DSA Playground — ensure tables exist and seed canonical problems
try:
    from app.db.models import Base
    from app.database import engine as _engine
    Base.metadata.create_all(bind=_engine)
    logger.info("✅ DSA tables created/verified.")

    from app.database import SessionLocal as _SL
    from app.services.dsa_seed_service import seed_problems
    _db = _SL()
    try:
        seed_problems(_db)
    finally:
        _db.close()
except Exception as e:
    logger.warning(f"DSA startup setup warning: {e}")


from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from app.limiter_config import limiter
from slowapi import _rate_limit_exceeded_handler

app = FastAPI(title="NeuraHire AI Backend", version="4.4")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# ==========================================
# GLOBAL ERROR HANDLER & TRACING MIDDLEWARE
# ==========================================
@app.middleware("http")
async def structured_logging_middleware(request: Request, call_next):
    request_id = str(uuid.uuid4())
    start_time = time.time()
    
    # Attach to request state for downstream use
    request.state.request_id = request_id
    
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
    return {"status": "healthy"}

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

