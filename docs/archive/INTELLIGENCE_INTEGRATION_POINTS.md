# Intelligence Integration Points

## Overview
This document identifies specific locations in the current codebase where future "Intelligence Layer" modules can be integrated without breaking existing functionality.

## 1. Skill Extraction Point
- **Location**: `backend/app/services/similarity.py` -> `extract_skills_universal()`
- **Current Mechanism**: Regex matching against a static `ROLE_SKILLS_DATABASE`.
- **Intelligence Upgrade**: Integrate an LLM-based structured skill extraction that identifies skills by context, even if they aren't in the static database.

## 2. Embedding Generation Point
- **Location**: `backend/app/services/similarity.py` -> `_safe_cosine_similarity()`
- **Current Mechanism**: TF-IDF vectorization with `sklearn`.
- **Intelligence Upgrade**: Replace TF-IDF with dense vector embeddings (e.g., `text-embedding-004`). This will move the comparison from keyword overlap to semantic meaning.

## 3. Candidate Profile Creation Point
- **Location**: `backend/app/routers/analyze_routes.py` -> `analyze_v2()`
- **Current Mechanism**: Parsing resume text temporarily for a single analysis report.
- **Intelligence Upgrade**: At this point, the extracted structured JSON (Work History, Skills) can be persisted into the `CandidateProfile` and `SkillProfile` entities (defined in `CAREER_DATA_MODEL.md`).

## 4. Semantic Scoring Point
- **Location**: `backend/app/services/resume_scoring.py` -> `resume_scoring_pipeline()`
- **Current Mechanism**: Weighted average of heuristic scores (ATS, Tone, Heuristic Similarity).
- **Intelligence Upgrade**: Introduce a new "Intelligence Score" derived from the semantic distance between the `CandidateProfile` vector and the `Job_Description` vector.

## 5. Predictive Recommendation Point
- **Location**: `backend/app/services/role_recommender.py` -> `recommend_roles()`
- **Current Mechanism**: AI prompt to Gemini + Heuristic match.
- **Intelligence Upgrade**: Feed the structured `CandidateProfile` and normalized `SkillProfile` into a vector search against a broader role database to predict career trajectory and logical next steps.
