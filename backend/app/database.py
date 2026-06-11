from sqlalchemy import create_engine, Column, Integer, String, Float, ForeignKey, MetaData, DateTime, Boolean
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from app.config import settings

import os

def get_database_url() -> str:
    url = os.getenv("DATABASE_URL")
    if not url:
        raise ValueError("CRITICAL: DATABASE_URL environment variable is missing!")
    return url

DATABASE_URL = get_database_url()

# Force SQLAlchemy to use psycopg v3 instead of psycopg2
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgres://",
        "postgresql+psycopg://",
        1
    )

elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgresql://",
        "postgresql+psycopg://",
        1
    )

print("FINAL DATABASE URL DRIVER:", DATABASE_URL.split(":")[0])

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

from sqlalchemy.engine import Engine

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

    # Authentication / Password Reset
    reset_password_token = Column(String, nullable=True, index=True)
    reset_password_expires_at = Column(DateTime, nullable=True)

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
# 🛑 USAGE RATE LIMIT MODEL
# ======================================
class UsageRateLimit(Base):
    __tablename__ = "usage_rate_limits"

    id = Column(Integer, primary_key=True, index=True)
    ip_address = Column(String, index=True, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=True)
    month_year = Column(String, index=True, nullable=False) # Format: YYYY-MM
    count = Column(Integer, default=0, nullable=False)


# ======================================
# 🧱 INITIALIZATION FUNCTION
# ======================================
def init_db():
    """Initialize the database and create all tables."""
    Base.metadata.create_all(bind=engine)

    # Inline migration: add columns if missing (safe for all envs)
    migration_statements = [
        "ALTER TABLE users ADD COLUMN profile_picture_url TEXT",
        "ALTER TABLE users ADD COLUMN stripe_customer_id TEXT",
        "ALTER TABLE users ADD COLUMN subscription_id TEXT",
        "ALTER TABLE users ADD COLUMN subscription_status VARCHAR DEFAULT 'free' NOT NULL",
        "ALTER TABLE users ADD COLUMN subscription_expires_at TIMESTAMP",
        "ALTER TABLE users ADD COLUMN billing_cycle_start TIMESTAMP",
        "ALTER TABLE users ADD COLUMN plan_monthly_credits INTEGER DEFAULT 50 NOT NULL",
        "ALTER TABLE users ADD COLUMN credits_reset_at TIMESTAMP",
        "CREATE TABLE IF NOT EXISTS usage_rate_limits (id SERIAL PRIMARY KEY, ip_address VARCHAR, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, month_year VARCHAR NOT NULL, count INTEGER DEFAULT 0 NOT NULL)",
        "CREATE INDEX IF NOT EXISTS ix_usage_rate_limits_ip_address ON usage_rate_limits(ip_address)",
        "CREATE INDEX IF NOT EXISTS ix_usage_rate_limits_user_id ON usage_rate_limits(user_id)",
        "CREATE INDEX IF NOT EXISTS ix_usage_rate_limits_month_year ON usage_rate_limits(month_year)",
    ]
    try:
        from sqlalchemy import text
        db = SessionLocal()
        for stmt in migration_statements:
            try:
                db.execute(text(stmt))
                db.commit()
            except Exception:
                db.rollback()
        db.close()
    except Exception as e:
        print(f"Skipping database schema migration check: {e}")

# ======================================
# 🧩 FASTAPI DEPENDENCY
# ======================================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
