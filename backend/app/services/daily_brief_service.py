# backend/app/services/daily_brief_service.py
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import json

from app.db.models import AnalysisHistory, IntelligenceMetadata, CandidateProfile, CareerGoal, CareerMission, CareerInsight, CareerAchievement, CareerStreak
from app.database import User
from app.services.career_goal_service import get_career_goals
from app.services.career_mission_service import get_weekly_missions
from app.services.career_streak_service import get_streak
from app.services.market_intelligence_service import get_market_intelligence
from app.services.career_insight_service import get_career_insights

def get_daily_brief(user_id: int, db: Session, local_time_str: str = None) -> dict:
    """
    Day 30: AI Daily Brief Engine
    Aggregates Goals, Missions, Insights, Market Intelligence, Momentum, Achievements, Streaks
    to generate a clean, unified, prioritized Daily Brief for reducing dashboard overload.
    """
    # 1. Gather Context
    # Name
    user = db.query(User).filter(User.id == user_id).first()
    candidate_name = user.name.split()[0] if user and user.name else "Explorer"

    # Time of day Greeting
    greeting_prefix = "Hello"
    if local_time_str:
        try:
            if "T" in local_time_str:
                time_part = local_time_str.split("T")[1]
                hour = int(time_part.split(":")[0])
                if 5 <= hour < 12:
                    greeting_prefix = "Good morning"
                elif 12 <= hour < 17:
                    greeting_prefix = "Good afternoon"
                elif 17 <= hour < 22:
                    greeting_prefix = "Good evening"
        except Exception:
            pass

    greeting = f"{greeting_prefix}, {candidate_name}!"

    # Streak
    streak_rec = get_streak(user_id, db)
    current_streak = streak_rec.current_streak if streak_rec else 0
    longest_streak = streak_rec.longest_streak if streak_rec else 0
    
    if current_streak == 0:
        streak_update = "Streak inactive. Complete a mission or upload a resume today to activate your habit loop!"
    elif current_streak == 1:
        streak_update = "1-day streak! Perform another action tomorrow to secure your Catalyst badge."
    else:
        streak_update = f"🔥 {current_streak}-day streak! Keep up the incredible momentum toward your milestone."

    # Goals
    goals = get_career_goals(user_id, db)
    
    # Missions
    missions = get_weekly_missions(user_id, db)
    active_missions = [m for m in missions if not m.completed]

    # Market Intelligence
    market_intel = get_market_intelligence(user_id, db)
    market_gaps = market_intel.get("market_gaps", [])
    target_role = market_intel.get("target_role", "General Engineering")

    # Achievements
    achievements = db.query(CareerAchievement).filter(CareerAchievement.user_id == user_id).all()

    # Momentum
    latest_analysis = db.query(AnalysisHistory).filter(
        AnalysisHistory.user_id == user_id
    ).order_by(AnalysisHistory.created_at.desc()).first()

    # Check if they have uploaded anything yet
    has_activity = (latest_analysis is not None)

    if not has_activity:
        career_momentum = "Stable (Awaiting first resume upload to track trajectory)"
        if goals:
            focus_goal = goals[0]
            current_focus = f"Hitting {focus_goal['target_score']}% ATS readiness threshold for target '{focus_goal['target_role']}'."
            next_action = "Upload your resume in the Resume Studio to calculate matching baselines for this target."
        else:
            current_focus = "Specify your target role and upload a resume to establish matching baselines."
            next_action = "Upload your initial resume in the Resume Studio to launch your profile readiness analysis."
        biggest_opportunity = "Identify high-demand trending skills (Python, SQL, Cloud Infrastructure) to align with market requirements."
    else:
        # Career Momentum
        # Base it on the score delta or general status
        if latest_analysis.score_delta and latest_analysis.score_delta > 0:
            career_momentum = f"Accelerating (+{latest_analysis.score_delta:.1f} readiness increase)"
        elif latest_analysis.score_delta and latest_analysis.score_delta < 0:
            career_momentum = f"Correction required ({latest_analysis.score_delta:.1f} readiness decrease)"
        else:
            career_momentum = "Consistent (Maintaining baseline readiness standard)"

        # Focus: Active goal target or next goal
        if goals:
            focus_goal = goals[0]
            current_focus = f"Hitting {focus_goal['target_score']}% ATS readiness threshold for target '{focus_goal['target_role']}'."
        elif active_missions:
            current_focus = f"Complete active weekly missions: '{active_missions[0].title}'."
        else:
            current_focus = "Maintain profile consistency and track emerging vacancies."

        # Opportunity: Market gaps
        if market_gaps:
            biggest_opportunity = f"Bridge the '{market_gaps[0]}' market skill gap to align with live '{target_role}' demand."
        else:
            biggest_opportunity = f"Acquire emerging technologies ({', '.join(market_intel.get('emerging_technologies', [])[:2])}) to stand out in recruiter searches."

        # Next Action: High score active mission or first mission
        if active_missions:
            # Sort active missions by score (descending) to prioritize
            sorted_m = sorted(active_missions, key=lambda x: x.mission_score, reverse=True)
            next_action = f"{sorted_m[0].title} ({sorted_m[0].difficulty} difficulty - Est: {sorted_m[0].estimated_time})"
        else:
            next_action = "Upload an updated resume revision to verify recent skill alignments."

    # 2. Priority Ordering / High-Value Alert lists
    # Grab ranked insights
    ranked_insights = get_career_insights(user_id, db)
    urgent_alerts = []
    for insight in ranked_insights:
        if not insight.get("read", True) and insight.get("priority") == "high":
            urgent_alerts.append({
                "title": insight.get("title"),
                "message": insight.get("message"),
                "why_this_matters": insight.get("why_this_matters")
            })

    # Limit to top 2 urgent alerts
    priority_alerts = urgent_alerts[:2]

    return {
        "greeting": greeting,
        "career_momentum": career_momentum,
        "current_focus": current_focus,
        "biggest_opportunity": biggest_opportunity,
        "next_action": next_action,
        "streak_update": streak_update,
        "current_streak": current_streak,
        "longest_streak": longest_streak,
        "priority_alerts": priority_alerts,
        "has_activity": has_activity
    }
