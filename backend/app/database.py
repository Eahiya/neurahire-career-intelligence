from sqlalchemy import create_engine, Column, Integer, String, Float, ForeignKey, MetaData, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, relationship

import os

# Loads backend/.env (local development) before DATABASE_URL is read below.
# Alembic and the app import this module before anything else touches config.
import app.config  # noqa: E402,F401

def get_database_url() -> str:
    """DATABASE_URL, with Postgres URLs pointed at the installed psycopg (v3) driver.

    Hosts hand out postgres:// or postgresql:// URLs, which SQLAlchemy would map
    to psycopg2. Alembic uses this too, so both connect the same way.
    """
    url = os.getenv("DATABASE_URL")
    if not url:
        raise ValueError("CRITICAL: DATABASE_URL environment variable is missing!")
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url

DATABASE_URL = get_database_url()

import logging
logging.getLogger("neurahire.database").info(f"Database driver: {DATABASE_URL.split(':')[0]}")

# Production-ready PostgreSQL pooling & stability
engine_args = {
    "echo": False,
    "pool_size": 20,
    "max_overflow": 10,
    "pool_recycle": 1800,
    "pool_pre_ping": True,
}

naming_convention = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s"
}


engine = create_engine(DATABASE_URL, **engine_args)

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base(metadata=MetaData(naming_convention=naming_convention))

# ======================================
# 👤 USER MODEL
# ======================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    profile_picture_url = Column(String, nullable=True)

    # Phase 3.7: Monetization Infrastructure (Track 3)
    subscription_tier = Column(String, default="free", nullable=False)
    ai_credits = Column(Integer, default=50, nullable=False)

    # Phase 4: Full Billing Architecture (Track 4)
    stripe_customer_id = Column(String, nullable=True, index=True)
    subscription_id = Column(String, nullable=True)
    subscription_status = Column(String, default="free", nullable=False)  # free|active|trialing|canceled|past_due
    subscription_expires_at = Column(DateTime, nullable=True)
    billing_cycle_start = Column(DateTime, nullable=True)
    plan_monthly_credits = Column(Integer, default=50, nullable=False)
    credits_reset_at = Column(DateTime, nullable=True)

    reports = relationship("Report", back_populates="user", cascade="all, delete-orphan")
    
    # Career Intelligence sidecars cascade deletions
    analyses = relationship("AnalysisHistory", cascade="all, delete-orphan")
    profile = relationship("CandidateProfile", cascade="all, delete-orphan", uselist=False)
    memory = relationship("CareerMemory", cascade="all, delete-orphan", uselist=False)
    goals = relationship("CareerGoal", cascade="all, delete-orphan")
    insights = relationship("CareerInsight", cascade="all, delete-orphan")
    missions = relationship("CareerMission", cascade="all, delete-orphan")
    achievements = relationship("CareerAchievement", cascade="all, delete-orphan")
    streaks = relationship("CareerStreak", cascade="all, delete-orphan", uselist=False)
    tracked_opportunities = relationship("OpportunityTracker", cascade="all, delete-orphan")
    drafts = relationship("CommunicationDraft", cascade="all, delete-orphan")
    feedback = relationship("BetaFeedback", cascade="all, delete-orphan")


# ======================================
# 🧾 REPORT MODEL
# ======================================
class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String, unique=True, index=True)
    similarity_score = Column(Float)
    ai_score = Column(Float)
    ats_score = Column(Float)
    matched_skills = Column(String)
    missing_skills = Column(String)
    suggestions = Column(String)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    user = relationship("User", back_populates="reports")


# ======================================
# 🧩 FASTAPI DEPENDENCY
# ======================================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
