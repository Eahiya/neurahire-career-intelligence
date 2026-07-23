# backend/app/routers/dsa_routes.py
# ==============================================================
# DSA Playground API — Interview-Grade Coding Intelligence
# All routes are rate-limited and authenticated
# ==============================================================

import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth import get_current_user
from app.db.models import DSAProblem, DSASubmission, DSAProfile
from app.services.dsa_execution_service import run_test_cases
from app.services.dsa_intelligence_service import (
    generate_coding_intelligence_report,
    analyze_code_complexity,
    generate_inline_code_review,
)
from app.limiter_config import limiter

logger = logging.getLogger("neurahire.dsa")
router = APIRouter(prefix="/dsa", tags=["DSA Playground"])


# ─────────────────────────────────────────
# SCHEMAS
# ─────────────────────────────────────────

class RunCodeRequest(BaseModel):
    slug: str
    language: str
    code: str


class AnalyzeComplexityRequest(BaseModel):
    code: str
    language: str


class SubmitCodeRequest(BaseModel):
    slug: str
    language: str
    code: str
    interview_mode: bool = False
    session_duration_seconds: Optional[int] = None
    violations: int = 0


# ─────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────

def _get_or_create_dsa_profile(user_id: int, db: Session) -> DSAProfile:
    profile = db.query(DSAProfile).filter(DSAProfile.user_id == user_id).first()
    if not profile:
        profile = DSAProfile(user_id=user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


def _update_profile_after_acceptance(profile: DSAProfile, problem: DSAProblem, language: str, db: Session):
    """Update streak, solve counts, language stats, and category mastery after an Accepted submission."""
    today = datetime.now(timezone.utc).date().isoformat()

    if profile.last_active_date != today:
        from datetime import timedelta
        yesterday = (datetime.now(timezone.utc).date() - timedelta(days=1)).isoformat()
        if profile.last_active_date == yesterday:
            profile.current_streak = (profile.current_streak or 0) + 1
        else:
            profile.current_streak = 1
        if profile.current_streak > (profile.longest_streak or 0):
            profile.longest_streak = profile.current_streak
        profile.last_active_date = today

    profile.total_solved = (profile.total_solved or 0) + 1
    if problem.difficulty == "Easy":
        profile.easy_solved = (profile.easy_solved or 0) + 1
    elif problem.difficulty == "Medium":
        profile.medium_solved = (profile.medium_solved or 0) + 1
    elif problem.difficulty == "Hard":
        profile.hard_solved = (profile.hard_solved or 0) + 1

    lang_stats = dict(profile.language_stats or {})
    lang_stats[language] = lang_stats.get(language, 0) + 1
    profile.language_stats = lang_stats

    if problem.category:
        cat_mastery = dict(profile.category_mastery or {})
        cat_mastery[problem.category] = cat_mastery.get(problem.category, 0) + 1
        profile.category_mastery = cat_mastery
        sorted_cats = sorted(cat_mastery.items(), key=lambda x: x[1], reverse=True)
        profile.strongest_categories = [c[0] for c in sorted_cats[:3]]
        profile.weakest_categories = [c[0] for c in sorted_cats[-3:]] if len(sorted_cats) > 3 else []

    _bump_career_streak(profile.user_id, "dsa_solve", db)
    db.commit()


def _bump_career_streak(user_id: int, activity_type: str, db: Session):
    """Also update the career-wide streak when DSA activity happens."""
    from app.db.models import CareerStreak
    from datetime import timedelta

    streak = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
    if not streak:
        streak = CareerStreak(user_id=user_id, current_streak=0, longest_streak=0)
        db.add(streak)
        db.flush()

    now = datetime.now(timezone.utc)
    if streak.last_activity:
        delta = (now.date() - streak.last_activity.date()).days
        if delta == 0:
            return
        elif delta == 1:
            streak.current_streak = (streak.current_streak or 0) + 1
        else:
            streak.current_streak = 1
    else:
        streak.current_streak = 1

    if streak.current_streak > (streak.longest_streak or 0):
        streak.longest_streak = streak.current_streak
    streak.last_activity = now
    streak.activity_type = activity_type


def _serialize_problem(p: DSAProblem, include_hidden: bool = False) -> dict:
    return {
        "id": p.id,
        "slug": p.slug,
        "title": p.title,
        "difficulty": p.difficulty,
        "category": p.category,
        "description": p.description,
        "constraints": p.constraints,
        "examples": p.examples,
        "hints": p.hints,
        "tags": p.tags,
        "company_tags": p.company_tags,
        "starter_code": p.starter_code,
        "public_tests": p.public_tests,
        "editorial": p.editorial if include_hidden else None,
        **({"hidden_tests": p.hidden_tests} if include_hidden else {}),
    }


# ─────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────

@router.get("/problems")
def list_problems(
    difficulty: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """List all active DSA problems with optional filters."""
    query = db.query(DSAProblem).filter(DSAProblem.is_active == True)
    if difficulty:
        query = query.filter(DSAProblem.difficulty == difficulty)
    if category:
        query = query.filter(DSAProblem.category == category)

    problems = query.all()
    return {
        "status": "success",
        "count": len(problems),
        "problems": [
            {
                "id": p.id,
                "slug": p.slug,
                "title": p.title,
                "difficulty": p.difficulty,
                "category": p.category,
                "tags": p.tags,
                "company_tags": p.company_tags,
            }
            for p in problems
        ],
    }


@router.get("/problems/{slug}")
def get_problem(slug: str, db: Session = Depends(get_db)):
    """Get full problem details by slug."""
    problem = db.query(DSAProblem).filter(
        DSAProblem.slug == slug,
        DSAProblem.is_active == True,
    ).first()

    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found.")

    return {"status": "success", "problem": _serialize_problem(problem)}


@router.post("/run")
@limiter.limit("20/minute")
async def run_code(
    request: Request,
    body: RunCodeRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Run code against PUBLIC test cases only.
    Fast feedback loop — does NOT generate AI report or save submission.
    """
    problem = db.query(DSAProblem).filter(DSAProblem.slug == body.slug).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found.")

    if not problem.public_tests:
        raise HTTPException(status_code=400, detail="No test cases available for this problem.")

    result = await run_test_cases(
        code=body.code,
        language=body.language,
        test_cases=problem.public_tests,
        is_submission=False,
    )

    return {"status": "success", "execution": result}


@router.post("/submit")
@limiter.limit("10/minute")
async def submit_code(
    request: Request,
    body: SubmitCodeRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Full submission: runs all hidden tests + generates AI Coding Intelligence Report.
    Saves to submission history and updates the user's DSA Profile.
    """
    problem = db.query(DSAProblem).filter(DSAProblem.slug == body.slug).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found.")

    all_tests = (problem.hidden_tests or []) + (problem.public_tests or [])
    if not all_tests:
        raise HTTPException(status_code=400, detail="No test cases configured.")

    # Run all tests
    execution = await run_test_cases(
        code=body.code,
        language=body.language,
        test_cases=all_tests,
        is_submission=True,
    )

    # Generate AI Intelligence Report
    intelligence_report = await generate_coding_intelligence_report(
        code=body.code,
        language=body.language,
        problem_title=problem.title,
        problem_difficulty=problem.difficulty,
        problem_category=problem.category,
        execution_status=execution["overall_status"],
        passed=execution["passed"],
        total=execution["total"],
        runtime_ms=execution["avg_runtime_ms"],
    )

    # Save submission
    submission = DSASubmission(
        user_id=current_user.id,
        problem_id=problem.id,
        language=body.language,
        code=body.code,
        status=execution["overall_status"],
        passed_tests=execution["passed"],
        total_tests=execution["total"],
        runtime_ms=execution["avg_runtime_ms"],
        memory_kb=None,
        intelligence_report=intelligence_report,
        interview_mode=body.interview_mode,
        session_duration_seconds=body.session_duration_seconds,
        violations=body.violations,
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    # Update profile on acceptance
    if execution["overall_status"] == "Accepted":
        profile = _get_or_create_dsa_profile(current_user.id, db)
        _update_profile_after_acceptance(profile, problem, body.language, db)

    return {
        "status": "success",
        "submission_id": submission.id,
        "execution": execution,
        "intelligence_report": intelligence_report,
    }


@router.get("/profile")
def get_dsa_profile(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get the user's DSA progression profile."""
    profile = _get_or_create_dsa_profile(current_user.id, db)

    # Recent submissions
    recent = (
        db.query(DSASubmission)
        .filter(DSASubmission.user_id == current_user.id)
        .order_by(DSASubmission.created_at.desc())
        .limit(10)
        .all()
    )

    # Unique solved problems (accepted)
    solved_slugs = (
        db.query(DSAProblem.slug, DSAProblem.title, DSAProblem.difficulty)
        .join(DSASubmission, DSASubmission.problem_id == DSAProblem.id)
        .filter(
            DSASubmission.user_id == current_user.id,
            DSASubmission.status == "Accepted",
        )
        .distinct()
        .all()
    )

    return {
        "status": "success",
        "profile": {
            "total_solved": profile.total_solved,
            "easy_solved": profile.easy_solved,
            "medium_solved": profile.medium_solved,
            "hard_solved": profile.hard_solved,
            "current_streak": profile.current_streak,
            "longest_streak": profile.longest_streak,
            "last_active_date": profile.last_active_date,
            "language_stats": profile.language_stats or {},
            "category_mastery": profile.category_mastery or {},
            "total_interview_sessions": profile.total_interview_sessions,
            "avg_interview_score": profile.avg_interview_score,
        },
        "solved_problems": [
            {"slug": s.slug, "title": s.title, "difficulty": s.difficulty}
            for s in solved_slugs
        ],
        "recent_submissions": [
            {
                "problem_id": s.problem_id,
                "language": s.language,
                "status": s.status,
                "runtime_ms": s.runtime_ms,
                "created_at": s.created_at.isoformat(),
            }
            for s in recent
        ],
    }


@router.get("/checklist")
def get_checklist(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Return the user's saved checklist solved map."""
    profile = _get_or_create_dsa_profile(current_user.id, db)
    return {"status": "success", "solved": profile.checklist_solved or {}}


class SyncChecklistRequest(BaseModel):
    solved: dict


@router.post("/sync-checklist")
@limiter.limit("10/minute")
def sync_checklist(
    request: Request,
    body: SyncChecklistRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Merge the client's checklist solved map into the backend.
    The client sends its full { problemId: { date } } map.
    We merge (union) so no solved status is lost from either side.
    """
    profile = _get_or_create_dsa_profile(current_user.id, db)
    server_solved = dict(profile.checklist_solved or {})

    for pid, data in body.solved.items():
        pid_str = str(pid)
        if pid_str not in server_solved:
            server_solved[pid_str] = data
        else:
            existing_date = server_solved[pid_str].get("date", 0) if isinstance(server_solved[pid_str], dict) else 0
            incoming_date = data.get("date", 0) if isinstance(data, dict) else 0
            if incoming_date < existing_date:
                server_solved[pid_str] = data

    profile.checklist_solved = server_solved
    db.commit()

    return {"status": "success", "solved": server_solved}


@router.get("/submissions/{problem_slug}")
def get_problem_submissions(
    problem_slug: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get a user's submission history for a specific problem."""
    problem = db.query(DSAProblem).filter(DSAProblem.slug == problem_slug).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found.")

    submissions = (
        db.query(DSASubmission)
        .filter(
            DSASubmission.user_id == current_user.id,
            DSASubmission.problem_id == problem.id,
        )
        .order_by(DSASubmission.created_at.desc())
        .limit(20)
        .all()
    )

    return {
        "status": "success",
        "submissions": [
            {
                "id": s.id,
                "language": s.language,
                "status": s.status,
                "passed_tests": s.passed_tests,
                "total_tests": s.total_tests,
                "runtime_ms": s.runtime_ms,
                "interview_mode": s.interview_mode,
                "created_at": s.created_at.isoformat(),
                "intelligence_report": s.intelligence_report,
            }
            for s in submissions
        ],
    }


class AIReviewRequest(BaseModel):
    slug: Optional[str] = None
    language: str
    code: str


@router.post("/ai-review")
@limiter.limit("10/minute")
async def ai_code_review(
    request: Request,
    body: AIReviewRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Real LLM-backed inline code review: returns line-anchored annotations for
    the editor. No canned/fake annotations — failures return an honest error.
    """
    if not body.code.strip():
        raise HTTPException(status_code=400, detail="Code is required for review.")

    problem_title, problem_description = "", ""
    if body.slug:
        problem = db.query(DSAProblem).filter(DSAProblem.slug == body.slug).first()
        if problem:
            problem_title = problem.title or ""
            problem_description = problem.description or ""

    try:
        review = await generate_inline_code_review(
            code=body.code,
            language=body.language,
            problem_title=problem_title,
            problem_description=problem_description,
        )
        return {"status": "success", "review": review}
    except Exception as e:
        logger.error(f"AI review failed: {e}")
        raise HTTPException(
            status_code=503,
            detail="AI review is temporarily unavailable. Please try again.",
        )


@router.post("/analyze-complexity")
@limiter.limit("30/minute")
async def analyze_complexity(
    request: Request,
    body: AnalyzeComplexityRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Fast, real-time estimation of Time and Space complexity.
    Called frequently via debouncing from the frontend.
    """
    if not body.code.strip():
        return {"status": "success", "complexity": {"time_complexity": "O(1)", "space_complexity": "O(1)"}}
        
    complexity = await analyze_code_complexity(body.code, body.language)
    
    return {
        "status": "success",
        "complexity": complexity
    }
