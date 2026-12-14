# Career Intelligence Data Model

## Proposed Entities (Conceptual)

### 1. CandidateProfile
- **Purpose**: The master record for a user's career identity.
- **Key Fields**: `user_id`, `headline`, `summary`, `target_roles`, `industry_focus`.
- **Relationships**: One-to-one with `User`, one-to-many with `ResumeVersion`, `CareerTimeline`.

### 2. ResumeVersion
- **Purpose**: Tracks evolution of resume documents over time.
- **Key Fields**: `resume_hash`, `version_number`, `file_path`, `raw_text`, `analysis_id`.
- **Relationships**: Many-to-one with `CandidateProfile`.

### 3. SkillProfile
- **Purpose**: A granular map of technical and soft skills.
- **Key Fields**: `skill_name`, `proficiency_level`, `last_verified_at`, `is_core`, `market_relevance_score`.
- **Relationships**: Many-to-one with `CandidateProfile`.

### 4. CareerTimeline
- **Purpose**: Chronological record of roles and education.
- **Key Fields**: `organization`, `role_title`, `start_date`, `end_date`, `key_achievements` (JSON).
- **Relationships**: Many-to-one with `CandidateProfile`.

### 5. RolePrediction
- **Purpose**: AI-generated logical next steps for the candidate.
- **Key Fields**: `predicted_role`, `confidence_score`, `required_upskilling`, `market_salary_est`.
- **Relationships**: Many-to-one with `CandidateProfile`.

### 6. GrowthMetrics
- **Purpose**: Tracking improvement velocity.
- **Key Fields**: `ats_score_trend`, `skill_count_delta`, `readiness_score`.
- **Relationships**: Many-to-one with `CandidateProfile`.

### 7. LearningRecommendations
- **Purpose**: Actionable steps to close skill gaps.
- **Key Fields**: `skill_gap_id`, `resource_name`, `resource_url`, `est_completion_time`.
- **Relationships**: Many-to-one with `CandidateProfile`.

## Implementation Strategy
- These entities will be implemented as SQLAlchemy models in a future phase.
- Migration will follow the `DATABASE_MIGRATION_PLAN.md` once the foundation is stable.
