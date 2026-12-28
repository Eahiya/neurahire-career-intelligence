# backend/app/routers/profile_routes.py
from fastapi import APIRouter, Depends, HTTPException, Request, status
from app.limiter_config import limiter
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import get_current_user
from app.services.career_profile_service import get_career_profile
from app.services.resume_comparison_service import compare_resumes

router = APIRouter(tags=["Career Profile"])

@router.get("/profile")
def fetch_career_profile(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        profile_data = get_career_profile(user_id, db)
        return {"status": "success", "data": profile_data}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch career profile: {str(e)}"
        )

@router.get("/profile/resume-comparison")
def fetch_resume_comparison(
    prev_id: int = None,
    curr_id: int = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        comparison_data = compare_resumes(user_id, db, prev_id, curr_id)
        return comparison_data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to compare resume versions: {str(e)}"
        )

# =========================
# CAREER GOALS TRACKING
# =========================
from pydantic import BaseModel
from app.services.career_goal_service import get_career_goals, create_career_goal

class GoalCreate(BaseModel):
    target_role: str
    target_score: float = 85.0
    deadline: str = None

@router.get("/profile/goals")
def fetch_goals(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"status": "success", "goals": get_career_goals(user_id, db)}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch goals: {str(e)}"
        )

@router.post("/profile/goals")
def add_goal(
    payload: GoalCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        new_goal = create_career_goal(
            user_id=user_id,
            target_role=payload.target_role,
            target_score=payload.target_score,
            deadline=payload.deadline,
            db=db
        )
        return {"status": "success", "goal": new_goal}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create goal: {str(e)}"
        )

# =========================
# PROACTIVE CAREER INSIGHTS
# =========================
from app.services.career_insight_service import get_career_insights, mark_insight_read

@router.get("/profile/insights")
def fetch_insights(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"status": "success", "insights": get_career_insights(user_id, db)}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch insights: {str(e)}"
        )

@router.patch("/profile/insights/{insight_id}/read")
def read_insight(
    insight_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        updated = mark_insight_read(user_id, insight_id, db)
        if not updated:
            raise HTTPException(status_code=404, detail="Insight not found")
        return {"status": "success", "insight": updated}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to mark insight as read: {str(e)}"
        )

# ============================
# MARKET INTELLIGENCE (Day 24)
# ============================
from app.services.market_intelligence_service import get_market_intelligence

@router.get("/profile/market-intelligence")
def fetch_market_intelligence(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"status": "success", "market_intelligence": get_market_intelligence(user_id, db)}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch market intelligence: {str(e)}"
        )

# ================================
# WEEKLY CAREER MISSIONS (Day 25)
# ================================
from app.services.career_mission_service import get_weekly_missions, mark_mission_complete

@router.get("/profile/missions")
def fetch_missions(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"status": "success", "missions": get_weekly_missions(user_id, db)}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch weekly missions: {str(e)}"
        )

@router.patch("/profile/missions/{mission_id}/complete")
def complete_mission(
    mission_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        updated = mark_mission_complete(user_id, mission_id, db)
        if not updated:
            raise HTTPException(status_code=404, detail="Mission not found")
        from app.services.logger_service import log_event
        log_event(
            event_type="usage_analytics",
            message=f"Mission completed: {mission_id}",
            user_id=str(user_id),
            route=f"/profile/missions/{mission_id}/complete"
        )
        return {"status": "success", "mission": updated}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to complete mission: {str(e)}"
        )

# ==================================
# ADAPTIVE LEARNING SIGNALS (Day 26)
# ==================================
from app.services.adaptive_learning_service import analyze_user_behavior

@router.get("/profile/adaptive-signals")
def fetch_adaptive_signals(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"status": "success", "adaptive_signals": analyze_user_behavior(user_id, db)}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch adaptive learning signals: {str(e)}"
        )


# ==================================
# CAREER ACHIEVEMENTS VAULT (Day 27)
# ==================================
from app.services.achievement_service import get_user_achievements

@router.get("/profile/achievements")
def fetch_achievements(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {
            "status": "success",
            "achievements": get_user_achievements(user_id, db)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch achievements: {str(e)}"
        )


# ==================================
# CAREER CONSISTENCY STREAKS (Day 29)
# ==================================
from app.services.career_streak_service import get_streak, record_activity

class StreakActivityRequest(BaseModel):
    activity_type: str # resume_upload, mission_complete, goal_update, profile_progress, achievement_unlock

@router.get("/profile/streak")
def fetch_streak(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        streak = get_streak(user_id, db)
        
        # Calculate upcoming milestone
        curr = streak.current_streak
        if curr < 3:
            upcoming = 3
        elif curr < 7:
            upcoming = 7
        elif curr < 30:
            upcoming = 30
        else:
            upcoming = curr + 10
            
        return {
            "status": "success",
            "streak": {
                "current_streak": streak.current_streak,
                "longest_streak": streak.longest_streak,
                "last_activity": streak.last_activity.isoformat() if streak.last_activity else None,
                "activity_type": streak.activity_type,
                "milestones": streak.milestones or [],
                "upcoming_milestone": upcoming
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch career streak: {str(e)}"
        )

@router.post("/profile/streak/activity")
def add_streak_activity(
    payload: StreakActivityRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        streak = record_activity(user_id, payload.activity_type, db)
        
        # Calculate upcoming milestone
        curr = streak.current_streak
        if curr < 3:
            upcoming = 3
        elif curr < 7:
            upcoming = 7
        elif curr < 30:
            upcoming = 30
        else:
            upcoming = curr + 10
            
        return {
            "status": "success",
            "streak": {
                "current_streak": streak.current_streak,
                "longest_streak": streak.longest_streak,
                "last_activity": streak.last_activity.isoformat() if streak.last_activity else None,
                "activity_type": streak.activity_type,
                "milestones": streak.milestones or [],
                "upcoming_milestone": upcoming
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to record streak activity: {str(e)}"
        )


# ==================================
# AI DAILY BRIEF ENGINE (Day 30)
# ==================================
from app.services.daily_brief_service import get_daily_brief

@router.get("/profile/daily-brief")
def fetch_daily_brief(
    local_time: str = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        brief = get_daily_brief(user_id, db, local_time)
        return {"status": "success", "daily_brief": brief}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch daily brief: {str(e)}"
        )

# ==================================
# OPPORTUNITY INTELLIGENCE (Day 31)
# ==================================
from fastapi import Query
from app.services.opportunity_service import (
    get_opportunities,
    JobSearchNotConfigured,
    JobSearchError,
)

@router.get("/opportunities")
def fetch_opportunities(
    query: str = Query(None, description="Explicit search term (role/keywords). Overrides profile targets."),
    location: str = Query(None, description="Optional location filter, e.g. 'London' or 'New York'."),
    remote: bool = Query(False, description="Only remote jobs."),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        opportunities = get_opportunities(
            user_id, db, query=query, location=location, remote_only=remote
        )
        message = None
        if not opportunities and not query:
            message = "Set a target role in your profile or search above to see live openings."
        return {"status": "success", "opportunities": opportunities, "configured": True, "message": message}
    except JobSearchNotConfigured as e:
        return {
            "status": "success",
            "opportunities": [],
            "configured": False,
            "message": str(e),
        }
    except JobSearchError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch opportunities: {str(e)}"
        )


# ==================================
# OPPORTUNITY TRACKER (Day 32)
# ==================================
from pydantic import BaseModel
from typing import List, Optional
from app.services.opportunity_tracker_service import (
    save_opportunity,
    change_status,
    get_tracked_opportunities
)

class SaveOpportunityRequest(BaseModel):
    opportunity_id: str
    title: str
    company: str
    match_score: Optional[int] = None
    fit_score: Optional[int] = None
    type: Optional[str] = None
    source: Optional[str] = None
    difficulty: Optional[str] = "Medium"
    missing_skills: List[str] = []
    reason: Optional[str] = ""
    notes: Optional[str] = ""
    job_url: Optional[str] = None
    apply_url: Optional[str] = None
    job_description: Optional[str] = None

class ChangeOpportunityStatusRequest(BaseModel):
    opportunity_id: str
    status: str
    notes: Optional[str] = None

@router.post("/opportunities/save")
def track_opportunity(
    req: SaveOpportunityRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
            
        # Phase 4 & 6: Print received payload dictionary
        print("TRACK_OPPORTUNITY RECEIVED PAYLOAD:", req.model_dump())
        import logging
        logger = logging.getLogger("neurahire")
        logger.info(f"Save opportunity received payload: {req.model_dump()}")

        # Gracefully resolve optional key mappings
        resolved_fit_score = req.fit_score if req.fit_score is not None else (req.match_score if req.match_score is not None else 0)
        resolved_source = req.source if req.source is not None else (req.type if req.type is not None else "Internal")
        resolved_difficulty = req.difficulty or "Medium"
        resolved_reason = req.reason or "Direct match recommendation."
        resolved_notes = req.notes or "Direct match recommendation."

        tracker = save_opportunity(
            user_id=user_id,
            opportunity_id=req.opportunity_id,
            title=req.title,
            company=req.company,
            match_score=resolved_fit_score,
            opp_type=resolved_source,
            difficulty=resolved_difficulty,
            missing_skills=req.missing_skills,
            reason=resolved_reason,
            notes=resolved_notes,
            job_url=req.job_url or req.apply_url,
            job_description=req.job_description,
            db=db
        )
        from app.services.logger_service import log_event
        log_event(
            event_type="opportunity_tracked",
            message=f"Opportunity saved: {req.opportunity_id}",
            user_id=str(user_id),
            route="/opportunities/save",
            role=req.title,
            fit_score=req.match_score,
            source=req.type
        )
        return {"status": "success", "tracked": tracker}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to track opportunity: {str(e)}"
        )

@router.patch("/opportunities/status")
def update_opportunity_status(
    req: ChangeOpportunityStatusRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        tracker = change_status(
            user_id=user_id,
            opportunity_id=req.opportunity_id,
            new_status=req.status,
            notes=req.notes,
            db=db
        )
        
        # Log structured analytics events
        if req.status == "Applied":
            from app.services.logger_service import log_event
            log_event(
                event_type="opportunity_applied",
                message=f"Opportunity marked as applied: {req.opportunity_id}",
                user_id=str(user_id),
                route="/opportunities/status",
                role=tracker.title,
                fit_score=tracker.match_score,
                source=tracker.type
            )
        elif req.status == "Interview":
            from app.services.logger_service import log_event
            log_event(
                event_type="opportunity_interview",
                message=f"Opportunity interview scheduled: {req.opportunity_id}",
                user_id=str(user_id),
                route="/opportunities/status",
                role=tracker.title,
                fit_score=tracker.match_score,
                source=tracker.type
            )

        return {"status": "success", "tracked": tracker}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update status: {str(e)}"
        )

@router.get("/opportunities/tracker")
def list_tracked_opportunities(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        tracked = get_tracked_opportunities(user_id, db)
        return {"status": "success", "tracked": tracked}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch tracked opportunities: {str(e)}"
        )


# ==================================
# CAREER FEEDBACK INTELLIGENCE (Day 33)
# ==================================
from app.services.career_feedback_service import generate_feedback_intelligence

@router.get("/opportunities/feedback")
def fetch_opportunities_feedback(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        feedback = generate_feedback_intelligence(user_id, db)
        return feedback
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate feedback intelligence: {str(e)}"
        )


# ==================================
# OPPORTUNITY FOLLOW-UP ASSISTANT (Day 34)
# ==================================
from app.services.opportunity_followup_service import generate_pipeline_followups

@router.get("/opportunities/followups")
def fetch_opportunities_followups(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        followups = generate_pipeline_followups(user_id, db)
        return followups
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate pipeline follow-up warnings: {str(e)}"
        )


# ==================================
# COMMUNICATION WORKSPACE (Day 35)
# ==================================
from app.services.communication_service import (
    get_drafts,
    create_draft,
    update_draft,
    delete_draft
)

@router.get("/communications")
def fetch_user_communications(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return get_drafts(user_id, db)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch communication drafts: {str(e)}"
        )

@router.post("/communications")
def add_user_communication_draft(
    payload: dict,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return create_draft(user_id, payload, db)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save communication draft: {str(e)}"
        )

@router.patch("/communications/{draft_id}")
def edit_user_communication_draft(
    draft_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return update_draft(user_id, draft_id, payload, db)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update communication draft: {str(e)}"
        )

@router.delete("/communications/{draft_id}")
def remove_user_communication_draft(
    draft_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return delete_draft(user_id, draft_id, db)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete communication draft: {str(e)}"
        )


# ==================================
# CONNECTED ACCOUNTS (GitHub/LeetCode)
# ==================================
from app.services.external_stats_service import fetch_leetcode_stats, fetch_github_stats

class ConnectAccountRequest(BaseModel):
    github_username: Optional[str] = None
    leetcode_username: Optional[str] = None

@router.get("/profile/connected-accounts")
def get_connected_accounts(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        from app.db.models import CandidateProfile
        user_id = current_user.id
        profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
        return {
            "status": "success",
            "accounts": {
                "github_username": profile.github_username if profile else None,
                "leetcode_username": profile.leetcode_username if profile else None,
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/profile/connect-accounts")
async def connect_accounts(
    payload: ConnectAccountRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        from app.db.models import CandidateProfile, DSAProfile
        user_id = current_user.id

        profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
        if not profile:
            profile = CandidateProfile(user_id=user_id)
            db.add(profile)
            db.flush()

        result = {"github": None, "leetcode": None}

        if payload.github_username is not None:
            username = payload.github_username.strip().lstrip("@")
            if username:
                gh_data = await fetch_github_stats(username)
                if gh_data:
                    profile.github_username = gh_data["username"]
                    profile.github_url = f"https://github.com/{gh_data['username']}"
                    result["github"] = gh_data
                else:
                    raise HTTPException(status_code=404, detail=f"GitHub user '{username}' not found")
            else:
                profile.github_username = None
                profile.github_url = None

        if payload.leetcode_username is not None:
            username = payload.leetcode_username.strip()
            if username:
                lc_data = await fetch_leetcode_stats(username)
                if lc_data:
                    profile.leetcode_username = lc_data["username"]
                    result["leetcode"] = lc_data

                    dsa = db.query(DSAProfile).filter(DSAProfile.user_id == user_id).first()
                    if not dsa:
                        dsa = DSAProfile(user_id=user_id)
                        db.add(dsa)
                        db.flush()

                    dsa.total_solved = max(dsa.total_solved or 0, lc_data["total_solved"])
                    dsa.easy_solved = max(dsa.easy_solved or 0, lc_data["easy_solved"])
                    dsa.medium_solved = max(dsa.medium_solved or 0, lc_data["medium_solved"])
                    dsa.hard_solved = max(dsa.hard_solved or 0, lc_data["hard_solved"])

                    existing_langs = dict(dsa.language_stats or {})
                    for lang, count in lc_data.get("language_stats", {}).items():
                        existing_langs[lang] = max(existing_langs.get(lang, 0), count)
                    dsa.language_stats = existing_langs
                else:
                    raise HTTPException(status_code=404, detail=f"LeetCode user '{username}' not found")
            else:
                profile.leetcode_username = None

        db.commit()
        return {"status": "success", "data": result}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================================
# AI NETWORKING COACH
# ==================================
from app.services.networking_coach_service import generate_networking_message, MESSAGE_TYPES

class NetworkingCoachRequest(BaseModel):
    message_type: str
    company: str
    role: str
    additional_context: Optional[str] = None

@router.get("/communications/coach-types")
def get_coach_message_types(
    current_user=Depends(get_current_user),
):
    return {
        "status": "success",
        "types": [
            {"value": k, "label": v["label"]}
            for k, v in MESSAGE_TYPES.items()
        ],
    }

@router.post("/communications/generate")
@limiter.limit("10/minute")
async def generate_coach_message(
    request: Request,
    payload: NetworkingCoachRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        user_skills = []
        from app.db.models import CandidateProfile
        profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == current_user.id).first()
        if profile and isinstance(profile.skills_summary, list):
            user_skills = profile.skills_summary[:10]

        if not user_skills:
            from app.db.models import AnalysisHistory
            latest = db.query(AnalysisHistory).filter(
                AnalysisHistory.user_id == current_user.id
            ).order_by(AnalysisHistory.created_at.desc()).first()
            if latest and latest.matched_skills:
                user_skills = latest.matched_skills[:10]

        result = await generate_networking_message(
            message_type=payload.message_type,
            company=payload.company,
            role=payload.role,
            user_name=current_user.name,
            user_skills=user_skills,
            additional_context=payload.additional_context,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/profile/onboarding")
def get_user_onboarding_state(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")

        from app.db.models import AnalysisHistory, OpportunityTracker, CareerGoal

        # 1. Check analyses/uploads count
        analyses_count = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).count()

        # 2. Check saved opportunities count
        opportunities_count = db.query(OpportunityTracker).filter(OpportunityTracker.user_id == user_id).count()

        # 3. Check goals count
        goals_count = db.query(CareerGoal).filter(CareerGoal.user_id == user_id).count()

        # Determine onboarding steps
        steps = {
            "first_login": True,
            "first_upload": analyses_count > 0,
            "first_analysis": analyses_count > 0,
            "first_opportunity_save": opportunities_count > 0,
        }

        # Provide localized coaching hints based on current progression
        if not steps["first_upload"]:
            current_step = "first_upload"
            hint = "🚀 Welcome to NeuraHire! To start your career intelligence journey, upload your resume for career intelligence on the Analysis page to evaluate your score and match potential roles."
        elif not steps["first_opportunity_save"]:
            current_step = "first_opportunity_save"
            hint = "🎯 Nice job on analyzing your career profile! Now head over to the Opportunities page to explore tailored roles, and save your first target role to track it."
        elif goals_count == 0:
            current_step = "first_goal"
            hint = "📈 Career momentum is building! Go to your Career Profile page and set your first target Role Goal to track consistency and readiness stats."
        else:
            current_step = "completed"
            hint = "⭐️ Fantastic! You've successfully completed all onboarding steps. You are fully set up to accelerate your career growth with NeuraHire!"

        return {
            "status": "success",
            "onboarding": {
                "steps": steps,
                "current_step": current_step,
                "hint": hint,
                "completed": current_step == "completed"
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch onboarding state: {str(e)}"
        )


# ======================================
# 👤 PROFILE PICTURE UPLOAD SYSTEM
# ======================================
class ProfilePictureUpdate(BaseModel):
    profile_picture_url: str

@router.put("/profile/picture")
def update_profile_picture(
    payload: ProfilePictureUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        from app.database import User
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user.profile_picture_url = payload.profile_picture_url
        db.commit()
        db.refresh(user)
        return {"status": "success", "profile_picture_url": user.profile_picture_url}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update profile picture: {str(e)}"
        )

@router.delete("/profile/picture")
def delete_profile_picture(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        from app.database import User
        user_id = current_user.id
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user.profile_picture_url = None
        db.commit()
        db.refresh(user)
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete profile picture: {str(e)}"
        )







