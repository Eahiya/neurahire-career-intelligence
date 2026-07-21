# backend/app/api/index.py

from fastapi import APIRouter
from app.routers import (
    auth_routes,
    history_routes,
    optimize,
    recommend_routes,
    health_routes,
    resume,
    cover_letter,
    interview_questions,
    analyze_routes,
    intelligence_routes,
    profile_routes,
    feedback_routes,
    career_intelligence_routes,
    billing_routes,
    dsa_routes,
    skill_gap_routes,
    pipeline_routes,
)

api_router = APIRouter()

# =========================
# AUTH
# =========================
api_router.include_router(auth_routes.router, prefix="/auth")

# =========================
# HISTORY (prefix defined in router)
# =========================
api_router.include_router(history_routes.router)

# =========================
# OPTIMIZE ROLE
# =========================
api_router.include_router(optimize.router)

# =========================
# RECOMMEND ROLES
# =========================
api_router.include_router(recommend_routes.router, prefix="/recommend_roles")

# =========================
# HEALTH
# =========================
api_router.include_router(health_routes.router)

# =========================
# RESUME AI COACH
# =========================
api_router.include_router(resume.router, prefix="/resume")

# =========================
# COVER LETTER
# =========================
api_router.include_router(cover_letter.router)

# =========================
# INTERVIEW QUESTIONS
# =========================
api_router.include_router(interview_questions.router)


# =========================
# ANALYSIS (Main)
# =========================
api_router.include_router(analyze_routes.router)

# =========================
# INTERNAL INTELLIGENCE
# =========================
api_router.include_router(intelligence_routes.router)

# =========================
# CAREER PROFILE
# =========================
api_router.include_router(profile_routes.router)

# =========================
# CLOSED BETA FEEDBACK
# =========================
api_router.include_router(feedback_routes.router)

# =========================
# CAREER INTELLIGENCE
# =========================
api_router.include_router(career_intelligence_routes.router)

# =========================
# CAREER PROGRESSION
# =========================
from app.routers import career_progression_routes
api_router.include_router(career_progression_routes.router)

# =========================
# BILLING & MONETIZATION (Track 4)
# =========================
api_router.include_router(billing_routes.router)

# =========================
# DSA PLAYGROUND
# =========================
api_router.include_router(dsa_routes.router)

# =========================
# SKILL GAP -> LEARNING PATH
# =========================
api_router.include_router(skill_gap_routes.router)

# =========================
# APPLICATION PIPELINE (KANBAN) + AUTO-TAILORING
# =========================
api_router.include_router(pipeline_routes.router)

