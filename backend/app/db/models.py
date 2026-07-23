# backend/app/db/models.py
# ==========================================================
# Analysis History Model — SAFE Versioned Schema
# Supports Resume Evolution Intelligence (Phase 1)
# ==========================================================

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    JSON,
    DateTime,
    ForeignKey,
    Boolean,
    Index,
)
from datetime import datetime, timezone
from sqlalchemy.orm import relationship
from app.database import Base
from sqlalchemy.types import TypeDecorator
from sqlalchemy.dialects.postgresql import JSONB as PG_JSONB
import sqlalchemy as sa

class JSONBType(TypeDecorator):
    """Platform-independent JSONB type. Maps to JSONB in PostgreSQL, standard JSON elsewhere."""
    impl = sa.JSON
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(PG_JSONB())
        else:
            return dialect.type_descriptor(sa.JSON())


class AnalysisHistory(Base):
    __tablename__ = "analysis_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    resume_name = Column(String, nullable=True)

    resume_hash = Column(String, nullable=True, index=True)
    resume_version = Column(Integer, nullable=True)

    previous_score = Column(Float, nullable=True)
    score_delta = Column(Float, nullable=True)

    ats_score = Column(Float, nullable=True)
    similarity_score = Column(Float, nullable=True)
    ai_score = Column(Float, nullable=True)
    readability_score = Column(Float, nullable=True)
    tone = Column(JSONBType, nullable=True)

    final_score = Column(Float, nullable=True)

    recommended_roles = Column(JSONBType, nullable=True)
    confidence_scores = Column(JSONBType, nullable=True)
    
    matched_skills = Column(JSONBType, nullable=True)
    missing_skills = Column(JSONBType, nullable=True)
    suggestions = Column(JSONBType, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    intelligence_metadata = relationship("IntelligenceMetadata", cascade="all, delete-orphan", uselist=False)

    __table_args__ = (
        Index("idx_analysis_history_user_created", "user_id", "created_at"),
    )


class IntelligenceMetadata(Base):
    """
    Experimental Sidecar Model for Intelligence Telemetry.
    """
    __tablename__ = "intelligence_metadata"

    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("analysis_history.id", ondelete="CASCADE"), nullable=False, index=True)

    semantic_score = Column(Float, nullable=True)
    cache_hit = Column(Integer, default=0)
    latency_ms = Column(Integer, nullable=True)
    embedding_provider = Column(String, default="gemini-004")
    failure_reason = Column(String, nullable=True)
    insights = Column(JSONBType, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    __table_args__ = (
        Index("idx_intel_metadata_analysis_created", "analysis_id", "created_at"),
    )


class CandidateProfile(Base):
    """
    Sidecar model for the Career Profile Foundation.
    """
    __tablename__ = "candidate_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    
    career_interests = Column(JSONBType, nullable=True)
    target_roles = Column(JSONBType, nullable=True)
    bio = Column(String, nullable=True)
    github_url = Column(String, nullable=True)
    linkedin_url = Column(String, nullable=True)
    skills_summary = Column(JSONBType, nullable=True)
    github_username = Column(String, nullable=True)
    leetcode_username = Column(String, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)


class CareerMemory(Base):
    """
    Sidecar model for the Long-Term Career Memory.
    """
    __tablename__ = "career_memories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)

    target_roles_history = Column(JSONBType, nullable=True)
    skills_history = Column(JSONBType, nullable=True)
    career_readiness_history = Column(JSONBType, nullable=True)
    career_momentum_history = Column(JSONBType, nullable=True)
    resume_versions = Column(JSONBType, nullable=True)
    milestones = Column(JSONBType, nullable=True)
    
    # Phase 3.1: Expanded memory
    target_companies = Column(JSONBType, nullable=True)
    recurring_weaknesses = Column(JSONBType, nullable=True)

    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False, index=True)


class CareerGoal(Base):
    """
    Sidecar model for the Career Goals Tracking System.
    """
    __tablename__ = "career_goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    target_role = Column(String, nullable=False)
    target_score = Column(Float, default=85.0, nullable=False)
    current_score = Column(Float, default=0.0, nullable=False)
    deadline = Column(String, nullable=True)
    status = Column(String, default="On Track", nullable=False, index=True)
    milestones = Column(JSONBType, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    __table_args__ = (
        Index("idx_career_goals_user_status", "user_id", "status"),
    )


class CareerInsight(Base):
    """
    Sidecar model for Proactive Career Insights.
    """
    __tablename__ = "career_insights"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    type = Column(String, nullable=False, index=True)
    title = Column(String, nullable=False)
    message = Column(String, nullable=False)
    priority = Column(String, default="medium", nullable=False, index=True)
    read = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)


class CareerMission(Base):
    """
    Sidecar model for the Weekly Career Mission Engine.
    """
    __tablename__ = "career_missions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    title = Column(String, nullable=False)
    reason = Column(String, nullable=False)
    impact = Column(String, nullable=False)
    difficulty = Column(String, default="Medium", nullable=False)
    estimated_time = Column(String, nullable=False)
    mission_score = Column(Integer, default=50, nullable=False)

    completed = Column(Boolean, default=False, nullable=False, index=True)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)


class CareerAchievement(Base):
    """
    Sidecar model for the Career Achievement Vault & Badge Engine.
    """
    __tablename__ = "career_achievements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    type = Column(String, nullable=False, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    rarity = Column(String, default="Common", nullable=False)
    unlocked_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    badge_icon = Column(String, nullable=True)


class CareerStreak(Base):
    """
    Sidecar model for Career Streak Consistency tracking.
    """
    __tablename__ = "career_streaks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)

    current_streak = Column(Integer, default=0, nullable=False)
    longest_streak = Column(Integer, default=0, nullable=False)
    last_activity = Column(DateTime, nullable=True)
    activity_type = Column(String, nullable=True)
    milestones = Column(JSONBType, nullable=True)


class OpportunityTracker(Base):
    """
    Sidecar model for dynamic opportunity lifecycle tracking.
    """
    __tablename__ = "opportunity_trackers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    opportunity_id = Column(String, nullable=False, index=True)

    status = Column(String, default="Saved", nullable=False, index=True)
    saved_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    notes = Column(String, nullable=True)

    title = Column(String, nullable=True)
    company = Column(String, nullable=True)
    match_score = Column(Integer, nullable=True)
    type = Column(String, nullable=True)
    difficulty = Column(String, nullable=True)
    missing_skills = Column(JSONBType, nullable=True)
    reason = Column(String, nullable=True)

    # Application-pipeline fields (Kanban + per-role auto-tailoring)
    job_url = Column(String, nullable=True)
    job_description = Column(Text, nullable=True)
    tailored = Column(JSONBType, nullable=True)  # cached auto-tailoring result

    status_history = Column(JSONBType, nullable=True)

    __table_args__ = (
        Index("idx_opportunity_trackers_user_status", "user_id", "status"),
    )


class UserResume(Base):
    """
    Stores the latest resume text per user so features like per-role
    auto-tailoring and cover letters can reuse it without a re-upload.
    One row per user (upserted on each authenticated analysis).
    """
    __tablename__ = "user_resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    resume_name = Column(String, nullable=True)
    resume_text = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)


class CommunicationDraft(Base):
    """
    Sidecar model for the Communication Workspace.
    """
    __tablename__ = "communication_drafts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    title = Column(String, nullable=False)
    type = Column(String, nullable=False, index=True)
    company = Column(String, nullable=True)
    role = Column(String, nullable=True)
    content = Column(String, nullable=False)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    edited = Column(Boolean, default=False, nullable=False)
    edit_history = Column(JSONBType, nullable=True)

    __table_args__ = (
        Index("idx_communication_drafts_user_created", "user_id", "created_at"),
    )


class BetaFeedback(Base):
    """
    Model for Closed Beta Feedback collection and friction tracking.
    """
    __tablename__ = "beta_feedback"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    category = Column(String, nullable=False, index=True)
    message = Column(String, nullable=False)
    severity = Column(String, nullable=False, default="low", index=True)
    page = Column(String, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    resolved = Column(Boolean, default=False, nullable=False, index=True)

    bug_metadata = Column(JSONBType, nullable=True)

    __table_args__ = (
        Index("idx_beta_feedback_user_resolved", "user_id", "resolved"),
    )


# ==========================================================
# TRACK 4: AI USAGE LOG
# Tracks every AI credit-consuming action for analytics,
# abuse detection, and billing intelligence.
# ==========================================================
class UsageLog(Base):
    __tablename__ = "usage_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    feature = Column(String, nullable=False, index=True)       # e.g. "resume_scan", "interview", "recruiter_sim"
    route = Column(String, nullable=True)                       # API route path
    credits_cost = Column(Integer, nullable=False, default=1)   # credits consumed
    credits_before = Column(Integer, nullable=True)             # snapshot before deduction
    credits_after = Column(Integer, nullable=True)              # snapshot after deduction
    subscription_tier = Column(String, nullable=True)           # plan at time of request

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    __table_args__ = (
        Index("idx_usage_log_user_feature", "user_id", "feature"),
        Index("idx_usage_log_user_created", "user_id", "created_at"),
    )


# ==========================================================
# TRACK 4: BILLING EVENT LOG
# Audit trail for all Stripe lifecycle events.
# ==========================================================
class BillingEvent(Base):
    __tablename__ = "billing_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)

    event_type = Column(String, nullable=False, index=True)    # e.g. "subscription.created", "payment.failed"
    stripe_event_id = Column(String, nullable=True, unique=True, index=True)  # idempotency
    stripe_customer_id = Column(String, nullable=True, index=True)
    stripe_subscription_id = Column(String, nullable=True)
    plan_name = Column(String, nullable=True)                   # plan at event time
    amount_usd = Column(Float, nullable=True)                   # amount in USD (if payment event)
    status = Column(String, nullable=True)                      # outcome status
    raw_payload = Column(JSONBType, nullable=True)              # full Stripe event for debugging

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    __table_args__ = (
        Index("idx_billing_event_user", "user_id", "event_type"),
    )


# ==========================================================
# DSA PLAYGROUND — Interview-Grade Coding Intelligence
# ==========================================================

class DSAProblem(Base):
    """Curated DSA/Interview problem with full metadata and test cases."""
    __tablename__ = "dsa_problems"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String, unique=True, nullable=False, index=True)
    title = Column(String, nullable=False)
    difficulty = Column(String, nullable=False, index=True)
    category = Column(String, nullable=False, index=True)
    description = Column(String, nullable=False)
    constraints = Column(JSONBType, nullable=True)
    examples = Column(JSONBType, nullable=True)
    hints = Column(JSONBType, nullable=True)
    tags = Column(JSONBType, nullable=True)
    company_tags = Column(JSONBType, nullable=True)
    starter_code = Column(JSONBType, nullable=True)
    public_tests = Column(JSONBType, nullable=True)
    hidden_tests = Column(JSONBType, nullable=True)
    editorial = Column(String, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    submissions = relationship("DSASubmission", back_populates="problem", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_dsa_problems_difficulty_category", "difficulty", "category"),
    )


class DSASubmission(Base):
    """Records every code submission for analytics and AI Coding Intelligence Reports."""
    __tablename__ = "dsa_submissions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    problem_id = Column(Integer, ForeignKey("dsa_problems.id", ondelete="CASCADE"), nullable=False, index=True)

    language = Column(String, nullable=False)
    code = Column(String, nullable=False)
    status = Column(String, nullable=False, index=True)
    passed_tests = Column(Integer, default=0)
    total_tests = Column(Integer, default=0)
    runtime_ms = Column(Float, nullable=True)
    memory_kb = Column(Float, nullable=True)
    intelligence_report = Column(JSONBType, nullable=True)
    interview_mode = Column(Boolean, default=False)
    session_duration_seconds = Column(Integer, nullable=True)
    violations = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    problem = relationship("DSAProblem", back_populates="submissions")

    __table_args__ = (
        Index("idx_dsa_submissions_user_problem", "user_id", "problem_id"),
        Index("idx_dsa_submissions_user_created", "user_id", "created_at"),
    )


class DSAProfile(Base):
    """Aggregated coding progression profile, integrated with Career Intelligence."""
    __tablename__ = "dsa_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    total_solved = Column(Integer, default=0)
    easy_solved = Column(Integer, default=0)
    medium_solved = Column(Integer, default=0)
    hard_solved = Column(Integer, default=0)
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    last_active_date = Column(String, nullable=True)
    language_stats = Column(JSONBType, nullable=True)
    category_mastery = Column(JSONBType, nullable=True)
    strongest_categories = Column(JSONBType, nullable=True)
    weakest_categories = Column(JSONBType, nullable=True)
    total_interview_sessions = Column(Integer, default=0)
    avg_interview_score = Column(Float, nullable=True)
    checklist_solved = Column(JSONBType, nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)


class InterviewReport(Base):
    """Persisted AI mock-interview report so users can review past sessions."""
    __tablename__ = "interview_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    role = Column(String, nullable=False)
    mode = Column(String, nullable=False)
    overall_readiness_score = Column(Integer, nullable=False)
    star_method_score = Column(Integer, nullable=True)
    technical_depth_score = Column(Integer, nullable=True)
    communication_score = Column(Integer, nullable=True)
    report_data = Column(JSONBType, nullable=False)
    transcript = Column(Text, nullable=True)
    cv_telemetry = Column(JSONBType, nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    __table_args__ = (
        Index("idx_interview_reports_user_created", "user_id", "created_at"),
    )
