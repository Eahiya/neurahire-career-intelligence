"""consolidated schema

Brings any database to the current schema:

* an empty database gets every table, constraint and index;
* a database built by the old startup code (``Base.metadata.create_all`` plus
  hand-written ``ALTER TABLE`` lists) gets whatever tables, columns and
  indexes it is missing. Nothing is dropped or altered.

The schema is frozen here rather than read from the models, so later model
changes need their own migrations.

Revision ID: a1f0c0de0001
Revises: e66a395d5c91
"""
import logging
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

from app.db.models import JSONBType

revision: str = "a1f0c0de0001"
down_revision: Union[str, Sequence[str], None] = "e66a395d5c91"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

log = logging.getLogger("alembic.runtime.migration")

_meta = sa.MetaData()

sa.Table(
    'dsa_problems',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('slug', sa.String(), nullable=False),
    sa.Column('title', sa.String(), nullable=False),
    sa.Column('difficulty', sa.String(), nullable=False),
    sa.Column('category', sa.String(), nullable=False),
    sa.Column('description', sa.String(), nullable=False),
    sa.Column('constraints', JSONBType(), nullable=True),
    sa.Column('examples', JSONBType(), nullable=True),
    sa.Column('hints', JSONBType(), nullable=True),
    sa.Column('tags', JSONBType(), nullable=True),
    sa.Column('company_tags', JSONBType(), nullable=True),
    sa.Column('starter_code', JSONBType(), nullable=True),
    sa.Column('public_tests', JSONBType(), nullable=True),
    sa.Column('hidden_tests', JSONBType(), nullable=True),
    sa.Column('editorial', sa.String(), nullable=True),
    sa.Column('is_active', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.PrimaryKeyConstraint('id', name='pk_dsa_problems'),
    sa.Index('idx_dsa_problems_difficulty_category', 'difficulty', 'category', unique=False),
    sa.Index('ix_dsa_problems_category', 'category', unique=False),
    sa.Index('ix_dsa_problems_difficulty', 'difficulty', unique=False),
    sa.Index('ix_dsa_problems_id', 'id', unique=False),
    sa.Index('ix_dsa_problems_slug', 'slug', unique=True),
)

sa.Table(
    'users',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(), nullable=False),
    sa.Column('email', sa.String(), nullable=False),
    sa.Column('password', sa.String(), nullable=False),
    sa.Column('profile_picture_url', sa.String(), nullable=True),
    sa.Column('subscription_tier', sa.String(), nullable=False),
    sa.Column('ai_credits', sa.Integer(), nullable=False),
    sa.Column('stripe_customer_id', sa.String(), nullable=True),
    sa.Column('subscription_id', sa.String(), nullable=True),
    sa.Column('subscription_status', sa.String(), nullable=False),
    sa.Column('subscription_expires_at', sa.DateTime(), nullable=True),
    sa.Column('billing_cycle_start', sa.DateTime(), nullable=True),
    sa.Column('plan_monthly_credits', sa.Integer(), nullable=False),
    sa.Column('credits_reset_at', sa.DateTime(), nullable=True),
    sa.PrimaryKeyConstraint('id', name='pk_users'),
    sa.UniqueConstraint('email', name='uq_users_email'),
    sa.Index('ix_users_id', 'id', unique=False),
    sa.Index('ix_users_stripe_customer_id', 'stripe_customer_id', unique=False),
)

sa.Table(
    'analysis_history',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=True),
    sa.Column('resume_name', sa.String(), nullable=True),
    sa.Column('resume_hash', sa.String(), nullable=True),
    sa.Column('resume_version', sa.Integer(), nullable=True),
    sa.Column('previous_score', sa.Float(), nullable=True),
    sa.Column('score_delta', sa.Float(), nullable=True),
    sa.Column('ats_score', sa.Float(), nullable=True),
    sa.Column('similarity_score', sa.Float(), nullable=True),
    sa.Column('ai_score', sa.Float(), nullable=True),
    sa.Column('readability_score', sa.Float(), nullable=True),
    sa.Column('tone', JSONBType(), nullable=True),
    sa.Column('final_score', sa.Float(), nullable=True),
    sa.Column('recommended_roles', JSONBType(), nullable=True),
    sa.Column('confidence_scores', JSONBType(), nullable=True),
    sa.Column('matched_skills', JSONBType(), nullable=True),
    sa.Column('missing_skills', JSONBType(), nullable=True),
    sa.Column('suggestions', JSONBType(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_analysis_history_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_analysis_history'),
    sa.Index('idx_analysis_history_user_created', 'user_id', 'created_at', unique=False),
    sa.Index('ix_analysis_history_created_at', 'created_at', unique=False),
    sa.Index('ix_analysis_history_id', 'id', unique=False),
    sa.Index('ix_analysis_history_resume_hash', 'resume_hash', unique=False),
    sa.Index('ix_analysis_history_user_id', 'user_id', unique=False),
)

sa.Table(
    'beta_feedback',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('category', sa.String(), nullable=False),
    sa.Column('message', sa.String(), nullable=False),
    sa.Column('severity', sa.String(), nullable=False),
    sa.Column('page', sa.String(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.Column('resolved', sa.Boolean(), nullable=False),
    sa.Column('bug_metadata', JSONBType(), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_beta_feedback_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_beta_feedback'),
    sa.Index('idx_beta_feedback_user_resolved', 'user_id', 'resolved', unique=False),
    sa.Index('ix_beta_feedback_category', 'category', unique=False),
    sa.Index('ix_beta_feedback_created_at', 'created_at', unique=False),
    sa.Index('ix_beta_feedback_id', 'id', unique=False),
    sa.Index('ix_beta_feedback_resolved', 'resolved', unique=False),
    sa.Index('ix_beta_feedback_severity', 'severity', unique=False),
    sa.Index('ix_beta_feedback_user_id', 'user_id', unique=False),
)

sa.Table(
    'billing_events',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=True),
    sa.Column('event_type', sa.String(), nullable=False),
    sa.Column('stripe_event_id', sa.String(), nullable=True),
    sa.Column('stripe_customer_id', sa.String(), nullable=True),
    sa.Column('stripe_subscription_id', sa.String(), nullable=True),
    sa.Column('plan_name', sa.String(), nullable=True),
    sa.Column('amount_usd', sa.Float(), nullable=True),
    sa.Column('status', sa.String(), nullable=True),
    sa.Column('raw_payload', JSONBType(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_billing_events_user_id_users', ondelete='SET NULL'),
    sa.PrimaryKeyConstraint('id', name='pk_billing_events'),
    sa.Index('idx_billing_event_user', 'user_id', 'event_type', unique=False),
    sa.Index('ix_billing_events_created_at', 'created_at', unique=False),
    sa.Index('ix_billing_events_event_type', 'event_type', unique=False),
    sa.Index('ix_billing_events_id', 'id', unique=False),
    sa.Index('ix_billing_events_stripe_customer_id', 'stripe_customer_id', unique=False),
    sa.Index('ix_billing_events_stripe_event_id', 'stripe_event_id', unique=True),
    sa.Index('ix_billing_events_user_id', 'user_id', unique=False),
)

sa.Table(
    'candidate_profiles',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('career_interests', JSONBType(), nullable=True),
    sa.Column('target_roles', JSONBType(), nullable=True),
    sa.Column('bio', sa.String(), nullable=True),
    sa.Column('github_url', sa.String(), nullable=True),
    sa.Column('linkedin_url', sa.String(), nullable=True),
    sa.Column('skills_summary', JSONBType(), nullable=True),
    sa.Column('github_username', sa.String(), nullable=True),
    sa.Column('leetcode_username', sa.String(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_candidate_profiles_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_candidate_profiles'),
    sa.Index('ix_candidate_profiles_created_at', 'created_at', unique=False),
    sa.Index('ix_candidate_profiles_id', 'id', unique=False),
    sa.Index('ix_candidate_profiles_user_id', 'user_id', unique=True),
)

sa.Table(
    'career_achievements',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('type', sa.String(), nullable=False),
    sa.Column('title', sa.String(), nullable=False),
    sa.Column('description', sa.String(), nullable=False),
    sa.Column('rarity', sa.String(), nullable=False),
    sa.Column('unlocked_at', sa.DateTime(), nullable=False),
    sa.Column('badge_icon', sa.String(), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_career_achievements_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_career_achievements'),
    sa.Index('ix_career_achievements_id', 'id', unique=False),
    sa.Index('ix_career_achievements_type', 'type', unique=False),
    sa.Index('ix_career_achievements_unlocked_at', 'unlocked_at', unique=False),
    sa.Index('ix_career_achievements_user_id', 'user_id', unique=False),
)

sa.Table(
    'career_goals',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('target_role', sa.String(), nullable=False),
    sa.Column('target_score', sa.Float(), nullable=False),
    sa.Column('current_score', sa.Float(), nullable=False),
    sa.Column('deadline', sa.String(), nullable=True),
    sa.Column('status', sa.String(), nullable=False),
    sa.Column('milestones', JSONBType(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_career_goals_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_career_goals'),
    sa.Index('idx_career_goals_user_status', 'user_id', 'status', unique=False),
    sa.Index('ix_career_goals_created_at', 'created_at', unique=False),
    sa.Index('ix_career_goals_id', 'id', unique=False),
    sa.Index('ix_career_goals_status', 'status', unique=False),
    sa.Index('ix_career_goals_user_id', 'user_id', unique=False),
)

sa.Table(
    'career_insights',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('type', sa.String(), nullable=False),
    sa.Column('title', sa.String(), nullable=False),
    sa.Column('message', sa.String(), nullable=False),
    sa.Column('priority', sa.String(), nullable=False),
    sa.Column('read', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_career_insights_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_career_insights'),
    sa.Index('ix_career_insights_created_at', 'created_at', unique=False),
    sa.Index('ix_career_insights_id', 'id', unique=False),
    sa.Index('ix_career_insights_priority', 'priority', unique=False),
    sa.Index('ix_career_insights_type', 'type', unique=False),
    sa.Index('ix_career_insights_user_id', 'user_id', unique=False),
)

sa.Table(
    'career_memories',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('target_roles_history', JSONBType(), nullable=True),
    sa.Column('skills_history', JSONBType(), nullable=True),
    sa.Column('career_readiness_history', JSONBType(), nullable=True),
    sa.Column('career_momentum_history', JSONBType(), nullable=True),
    sa.Column('resume_versions', JSONBType(), nullable=True),
    sa.Column('milestones', JSONBType(), nullable=True),
    sa.Column('target_companies', JSONBType(), nullable=True),
    sa.Column('recurring_weaknesses', JSONBType(), nullable=True),
    sa.Column('updated_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_career_memories_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_career_memories'),
    sa.Index('ix_career_memories_id', 'id', unique=False),
    sa.Index('ix_career_memories_updated_at', 'updated_at', unique=False),
    sa.Index('ix_career_memories_user_id', 'user_id', unique=True),
)

sa.Table(
    'career_missions',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('title', sa.String(), nullable=False),
    sa.Column('reason', sa.String(), nullable=False),
    sa.Column('impact', sa.String(), nullable=False),
    sa.Column('difficulty', sa.String(), nullable=False),
    sa.Column('estimated_time', sa.String(), nullable=False),
    sa.Column('mission_score', sa.Integer(), nullable=False),
    sa.Column('completed', sa.Boolean(), nullable=False),
    sa.Column('completed_at', sa.DateTime(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_career_missions_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_career_missions'),
    sa.Index('ix_career_missions_completed', 'completed', unique=False),
    sa.Index('ix_career_missions_created_at', 'created_at', unique=False),
    sa.Index('ix_career_missions_id', 'id', unique=False),
    sa.Index('ix_career_missions_user_id', 'user_id', unique=False),
)

sa.Table(
    'career_streaks',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('current_streak', sa.Integer(), nullable=False),
    sa.Column('longest_streak', sa.Integer(), nullable=False),
    sa.Column('last_activity', sa.DateTime(), nullable=True),
    sa.Column('activity_type', sa.String(), nullable=True),
    sa.Column('milestones', JSONBType(), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_career_streaks_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_career_streaks'),
    sa.Index('ix_career_streaks_id', 'id', unique=False),
    sa.Index('ix_career_streaks_user_id', 'user_id', unique=True),
)

sa.Table(
    'communication_drafts',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('title', sa.String(), nullable=False),
    sa.Column('type', sa.String(), nullable=False),
    sa.Column('company', sa.String(), nullable=True),
    sa.Column('role', sa.String(), nullable=True),
    sa.Column('content', sa.String(), nullable=False),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.Column('edited', sa.Boolean(), nullable=False),
    sa.Column('edit_history', JSONBType(), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_communication_drafts_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_communication_drafts'),
    sa.Index('idx_communication_drafts_user_created', 'user_id', 'created_at', unique=False),
    sa.Index('ix_communication_drafts_created_at', 'created_at', unique=False),
    sa.Index('ix_communication_drafts_id', 'id', unique=False),
    sa.Index('ix_communication_drafts_type', 'type', unique=False),
    sa.Index('ix_communication_drafts_user_id', 'user_id', unique=False),
)

sa.Table(
    'dsa_profiles',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('total_solved', sa.Integer(), nullable=True),
    sa.Column('easy_solved', sa.Integer(), nullable=True),
    sa.Column('medium_solved', sa.Integer(), nullable=True),
    sa.Column('hard_solved', sa.Integer(), nullable=True),
    sa.Column('current_streak', sa.Integer(), nullable=True),
    sa.Column('longest_streak', sa.Integer(), nullable=True),
    sa.Column('last_active_date', sa.String(), nullable=True),
    sa.Column('language_stats', JSONBType(), nullable=True),
    sa.Column('category_mastery', JSONBType(), nullable=True),
    sa.Column('strongest_categories', JSONBType(), nullable=True),
    sa.Column('weakest_categories', JSONBType(), nullable=True),
    sa.Column('total_interview_sessions', sa.Integer(), nullable=True),
    sa.Column('avg_interview_score', sa.Float(), nullable=True),
    sa.Column('checklist_solved', JSONBType(), nullable=True),
    sa.Column('updated_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_dsa_profiles_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_dsa_profiles'),
    sa.Index('ix_dsa_profiles_id', 'id', unique=False),
    sa.Index('ix_dsa_profiles_user_id', 'user_id', unique=True),
)

sa.Table(
    'dsa_submissions',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('problem_id', sa.Integer(), nullable=False),
    sa.Column('language', sa.String(), nullable=False),
    sa.Column('code', sa.String(), nullable=False),
    sa.Column('status', sa.String(), nullable=False),
    sa.Column('passed_tests', sa.Integer(), nullable=True),
    sa.Column('total_tests', sa.Integer(), nullable=True),
    sa.Column('runtime_ms', sa.Float(), nullable=True),
    sa.Column('memory_kb', sa.Float(), nullable=True),
    sa.Column('intelligence_report', JSONBType(), nullable=True),
    sa.Column('interview_mode', sa.Boolean(), nullable=True),
    sa.Column('session_duration_seconds', sa.Integer(), nullable=True),
    sa.Column('violations', sa.Integer(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['problem_id'], ['dsa_problems.id'], name='fk_dsa_submissions_problem_id_dsa_problems', ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_dsa_submissions_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_dsa_submissions'),
    sa.Index('idx_dsa_submissions_user_created', 'user_id', 'created_at', unique=False),
    sa.Index('idx_dsa_submissions_user_problem', 'user_id', 'problem_id', unique=False),
    sa.Index('ix_dsa_submissions_created_at', 'created_at', unique=False),
    sa.Index('ix_dsa_submissions_id', 'id', unique=False),
    sa.Index('ix_dsa_submissions_problem_id', 'problem_id', unique=False),
    sa.Index('ix_dsa_submissions_status', 'status', unique=False),
    sa.Index('ix_dsa_submissions_user_id', 'user_id', unique=False),
)

sa.Table(
    'interview_reports',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('role', sa.String(), nullable=False),
    sa.Column('mode', sa.String(), nullable=False),
    sa.Column('overall_readiness_score', sa.Integer(), nullable=False),
    sa.Column('star_method_score', sa.Integer(), nullable=True),
    sa.Column('technical_depth_score', sa.Integer(), nullable=True),
    sa.Column('communication_score', sa.Integer(), nullable=True),
    sa.Column('report_data', JSONBType(), nullable=False),
    sa.Column('transcript', sa.Text(), nullable=True),
    sa.Column('cv_telemetry', JSONBType(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_interview_reports_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_interview_reports'),
    sa.Index('idx_interview_reports_user_created', 'user_id', 'created_at', unique=False),
    sa.Index('ix_interview_reports_created_at', 'created_at', unique=False),
    sa.Index('ix_interview_reports_id', 'id', unique=False),
    sa.Index('ix_interview_reports_user_id', 'user_id', unique=False),
)

sa.Table(
    'opportunity_trackers',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('opportunity_id', sa.String(), nullable=False),
    sa.Column('status', sa.String(), nullable=False),
    sa.Column('saved_at', sa.DateTime(), nullable=False),
    sa.Column('notes', sa.String(), nullable=True),
    sa.Column('title', sa.String(), nullable=True),
    sa.Column('company', sa.String(), nullable=True),
    sa.Column('match_score', sa.Integer(), nullable=True),
    sa.Column('type', sa.String(), nullable=True),
    sa.Column('difficulty', sa.String(), nullable=True),
    sa.Column('missing_skills', JSONBType(), nullable=True),
    sa.Column('reason', sa.String(), nullable=True),
    sa.Column('job_url', sa.String(), nullable=True),
    sa.Column('job_description', sa.Text(), nullable=True),
    sa.Column('tailored', JSONBType(), nullable=True),
    sa.Column('status_history', JSONBType(), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_opportunity_trackers_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_opportunity_trackers'),
    sa.Index('idx_opportunity_trackers_user_status', 'user_id', 'status', unique=False),
    sa.Index('ix_opportunity_trackers_id', 'id', unique=False),
    sa.Index('ix_opportunity_trackers_opportunity_id', 'opportunity_id', unique=False),
    sa.Index('ix_opportunity_trackers_saved_at', 'saved_at', unique=False),
    sa.Index('ix_opportunity_trackers_status', 'status', unique=False),
    sa.Index('ix_opportunity_trackers_user_id', 'user_id', unique=False),
)

sa.Table(
    'reports',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('report_id', sa.String(), nullable=True),
    sa.Column('similarity_score', sa.Float(), nullable=True),
    sa.Column('ai_score', sa.Float(), nullable=True),
    sa.Column('ats_score', sa.Float(), nullable=True),
    sa.Column('matched_skills', sa.String(), nullable=True),
    sa.Column('missing_skills', sa.String(), nullable=True),
    sa.Column('suggestions', sa.String(), nullable=True),
    sa.Column('user_id', sa.Integer(), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_reports_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_reports'),
    sa.Index('ix_reports_id', 'id', unique=False),
    sa.Index('ix_reports_report_id', 'report_id', unique=True),
)

sa.Table(
    'usage_logs',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('feature', sa.String(), nullable=False),
    sa.Column('route', sa.String(), nullable=True),
    sa.Column('credits_cost', sa.Integer(), nullable=False),
    sa.Column('credits_before', sa.Integer(), nullable=True),
    sa.Column('credits_after', sa.Integer(), nullable=True),
    sa.Column('subscription_tier', sa.String(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_usage_logs_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_usage_logs'),
    sa.Index('idx_usage_log_user_created', 'user_id', 'created_at', unique=False),
    sa.Index('idx_usage_log_user_feature', 'user_id', 'feature', unique=False),
    sa.Index('ix_usage_logs_created_at', 'created_at', unique=False),
    sa.Index('ix_usage_logs_feature', 'feature', unique=False),
    sa.Index('ix_usage_logs_id', 'id', unique=False),
    sa.Index('ix_usage_logs_user_id', 'user_id', unique=False),
)

sa.Table(
    'user_resumes',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('resume_name', sa.String(), nullable=True),
    sa.Column('resume_text', sa.Text(), nullable=False),
    sa.Column('updated_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_user_resumes_user_id_users', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_user_resumes'),
    sa.Index('ix_user_resumes_id', 'id', unique=False),
    sa.Index('ix_user_resumes_user_id', 'user_id', unique=True),
)

sa.Table(
    'intelligence_metadata',
    _meta,
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('analysis_id', sa.Integer(), nullable=False),
    sa.Column('semantic_score', sa.Float(), nullable=True),
    sa.Column('cache_hit', sa.Integer(), nullable=True),
    sa.Column('latency_ms', sa.Integer(), nullable=True),
    sa.Column('embedding_provider', sa.String(), nullable=True),
    sa.Column('failure_reason', sa.String(), nullable=True),
    sa.Column('insights', JSONBType(), nullable=True),
    sa.Column('created_at', sa.DateTime(), nullable=False),
    sa.ForeignKeyConstraint(['analysis_id'], ['analysis_history.id'], name='fk_intelligence_metadata_analysis_id_analysis_history', ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name='pk_intelligence_metadata'),
    sa.Index('idx_intel_metadata_analysis_created', 'analysis_id', 'created_at', unique=False),
    sa.Index('ix_intelligence_metadata_analysis_id', 'analysis_id', unique=False),
    sa.Index('ix_intelligence_metadata_created_at', 'created_at', unique=False),
    sa.Index('ix_intelligence_metadata_id', 'id', unique=False),
)


# Server-side defaults used only when a NOT NULL column has to be added to an
# existing table (existing rows need a value). Taken from the model defaults.
_NOW = sa.text("CURRENT_TIMESTAMP")
_BACKFILL = {
    ("users", "subscription_tier"): sa.text("'free'"),
    ("users", "ai_credits"): sa.text("50"),
    ("users", "subscription_status"): sa.text("'free'"),
    ("users", "plan_monthly_credits"): sa.text("50"),
    ("dsa_problems", "is_active"): sa.true(),
    ("beta_feedback", "severity"): sa.text("'low'"),
    ("beta_feedback", "resolved"): sa.false(),
    ("career_achievements", "rarity"): sa.text("'Common'"),
    ("career_goals", "target_score"): sa.text("85.0"),
    ("career_goals", "current_score"): sa.text("0.0"),
    ("career_goals", "status"): sa.text("'On Track'"),
    ("career_insights", "priority"): sa.text("'medium'"),
    ("career_insights", "read"): sa.false(),
    ("career_missions", "difficulty"): sa.text("'Medium'"),
    ("career_missions", "mission_score"): sa.text("50"),
    ("career_missions", "completed"): sa.false(),
    ("career_streaks", "current_streak"): sa.text("0"),
    ("career_streaks", "longest_streak"): sa.text("0"),
    ("communication_drafts", "edited"): sa.false(),
    ("opportunity_trackers", "status"): sa.text("'Saved'"),
    ("usage_logs", "credits_cost"): sa.text("1"),
}
_TIMESTAMP_COLUMNS = {"created_at", "updated_at", "unlocked_at", "saved_at"}


def _column_to_add(table: sa.Table, column: sa.Column) -> sa.Column:
    new = column._copy()
    if not new.nullable and new.server_default is None:
        default = _BACKFILL.get((table.name, column.name))
        if default is None and column.name in _TIMESTAMP_COLUMNS:
            default = _NOW
        if default is not None:
            new.server_default = sa.schema.DefaultClause(default)
        else:
            # No sensible value for existing rows: add it as nullable.
            new.nullable = True
    return new


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing_tables = set(inspector.get_table_names())

    for table in _meta.sorted_tables:
        if table.name not in existing_tables:
            table.create(bind)
            continue

        existing_columns = {c["name"] for c in inspector.get_columns(table.name)}
        for column in table.columns:
            if column.name not in existing_columns:
                log.info("Adding missing column %s.%s", table.name, column.name)
                op.add_column(table.name, _column_to_add(table, column))

        existing_indexes = {i["name"] for i in inspector.get_indexes(table.name)}
        existing_indexes |= {u["name"] for u in inspector.get_unique_constraints(table.name)}
        for index in table.indexes:
            if index.name in existing_indexes:
                continue
            columns = [c.name for c in index.columns]
            if not index.unique:
                op.create_index(index.name, table.name, columns)
                continue
            # A unique index can fail on existing duplicate rows; don't abort the upgrade.
            try:
                with bind.begin_nested():
                    op.create_index(index.name, table.name, columns, unique=True)
            except sa.exc.DBAPIError as exc:
                log.warning("Skipped unique index %s on %s: %s", index.name, table.name, exc.orig)


def downgrade() -> None:
    raise NotImplementedError("The consolidated baseline cannot be downgraded.")
