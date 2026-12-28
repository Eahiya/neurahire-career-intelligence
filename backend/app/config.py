# backend/app/config.py
import os
import sys
import secrets
from pydantic import BaseModel
from typing import List, Optional
from dotenv import load_dotenv

import logging

logger = logging.getLogger("neurahire.config")

# Load .env if it exists
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(BASE_DIR, ".env")

logger.debug(f"Env loading: BASE_DIR={BASE_DIR}, ENV_PATH={ENV_PATH}, exists={os.path.exists(ENV_PATH)}")

if os.path.exists(ENV_PATH):
    load_dotenv(ENV_PATH)
    logger.info("Local .env file loaded.")
else:
    # Normal in production: config comes from process environment variables.
    logger.info("No local .env file; using process environment (expected in production).")

class Settings(BaseModel):
    # API Keys
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    
    OPENROUTER_API_KEY: Optional[str] = os.getenv("OPENROUTER_API_KEY")
    OPENROUTER_MODEL: str = os.getenv("OPENROUTER_MODEL", "google/gemini-2.5-flash")
    
    NVIDIA_API_KEY: Optional[str] = os.getenv("NVIDIA_API_KEY")
    NVIDIA_MODEL: str = os.getenv("NVIDIA_MODEL", "stepfun-ai/step-3.7-flash")

    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "openrouter")

    # Real AI calls allowed per person per day (resets at midnight Pacific,
    # with Google's free-tier quota). 0 turns the limit off.
    AI_DAILY_LIMIT_PER_USER: int = int(os.getenv("AI_DAILY_LIMIT_PER_USER", "100"))
    AI_DAILY_LIMIT_PER_GUEST: int = int(os.getenv("AI_DAILY_LIMIT_PER_GUEST", "20"))

    # ElevenLabs TTS — premium interviewer voices (falls back to edge-tts)
    ELEVENLABS_API_KEY: Optional[str] = os.getenv("ELEVENLABS_API_KEY")
    ELEVENLABS_MODEL: str = os.getenv("ELEVENLABS_MODEL", "eleven_flash_v2_5")

    # Resend — transactional email (password reset, contact form)
    RESEND_API_KEY: Optional[str] = os.getenv("RESEND_API_KEY")
    EMAIL_FROM: str = os.getenv("EMAIL_FROM", "NeuraHire <onboarding@resend.dev>")
    CONTACT_EMAIL: str = os.getenv("CONTACT_EMAIL", "cravixclaude@gmail.com")
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "https://neurahire-career-intelligence.vercel.app")

    # Per-feature LLM model overrides — fast model for chat, reasoning for reports
    INTERVIEW_CHAT_MODEL: Optional[str] = os.getenv("INTERVIEW_CHAT_MODEL")
    REPORT_MODEL: Optional[str] = os.getenv("REPORT_MODEL")

    # Live job search (JSearch via OpenWeb Ninja) — powers real Opportunities listings
    OPENWEBNINJA_API_KEY: Optional[str] = os.getenv("OPENWEBNINJA_API_KEY")
    JSEARCH_URL: str = os.getenv("JSEARCH_URL", "https://api.openwebninja.com/jsearch/search-v2")
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL")
    
    # JWT
    # Note: Use JWT_SECRET_KEY as in auth.py or SECRET_KEY
    # Resolved by _resolve_secret_key() below — never a hardcoded fallback.
    SECRET_KEY: str = ""
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "480"))
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Application
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "production")
    
    # Admins — comma-separated emails, from env only. There is deliberately
    # no default: registration does not verify email ownership, so a default
    # address could be claimed by anyone who registers it first.
    @property
    def admin_emails(self) -> set:
        raw = os.getenv("ADMIN_EMAILS") or os.getenv("BETA_ADMIN_EMAILS") or ""
        return {e.strip().lower() for e in raw.split(",") if e.strip()}

    def is_admin(self, user) -> bool:
        email = (getattr(user, "email", "") or "").strip().lower()
        return bool(email) and email in self.admin_emails

    # CORS
    @property
    def cors_origins(self) -> List[str]:
        origins = os.getenv("ALLOWED_ORIGINS")
        if origins:
            return [o.strip() for o in origins.split(",")]
        return [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "https://neurahire-resume-analyzer.netlify.app",
            "https://ai-resume-analyzer.vercel.app",
        ]

def _is_non_production() -> bool:
    """True for local dev and test runs, where an ephemeral secret is acceptable."""
    env = os.getenv("ENVIRONMENT", "production").strip().lower()
    return (
        env in {"development", "dev", "local", "test", "testing"}
        or os.getenv("TESTING") == "true"
        or "pytest" in sys.modules
    )


_MIN_SECRET_LENGTH = 32


def _resolve_secret_key() -> str:
    """
    Return the JWT signing secret.

    A hardcoded fallback would let anyone forge a login token for any user
    whenever the env var is missing, so in production we refuse to start
    instead. Local dev/test runs get a random per-process secret (tokens
    simply stop working after a restart).
    """
    secret = os.getenv("JWT_SECRET_KEY") or os.getenv("SECRET_KEY")
    if secret:
        if len(secret) < _MIN_SECRET_LENGTH and not _is_non_production():
            logger.warning(
                f"JWT_SECRET_KEY is shorter than {_MIN_SECRET_LENGTH} characters and may be "
                "brute-forceable. Rotate it to a long random value."
            )
        return secret

    if _is_non_production():
        logger.warning("JWT_SECRET_KEY not set — using an ephemeral random secret (dev/test only).")
        return secrets.token_urlsafe(48)

    raise RuntimeError(
        "JWT_SECRET_KEY is not set. Refusing to start in production without a signing secret. "
        'Generate one with: python -c "import secrets; print(secrets.token_urlsafe(48))"'
    )


settings = Settings()
settings.SECRET_KEY = _resolve_secret_key()

# No key material (even prefixes/lengths) in production logs.
logger.info(f"Settings loaded. LLM_PROVIDER={settings.LLM_PROVIDER}, OPENROUTER_MODEL={settings.OPENROUTER_MODEL}")
