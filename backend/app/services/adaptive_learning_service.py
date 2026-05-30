# backend/app/services/adaptive_learning_service.py
from sqlalchemy.orm import Session
from app.db.models import CareerMission, CareerGoal, AnalysisHistory

def analyze_user_behavior(user_id: int, db: Session) -> dict:
    """
    Analyzes user behavior metrics dynamically from completed missions,
    goals, and smart match histories.
    Generates a personalized Behavior Profile and Adaptive Coaching Signals.
    """
    missions = db.query(CareerMission).filter(CareerMission.user_id == user_id).all()
    goals = db.query(CareerGoal).filter(CareerGoal.user_id == user_id).all()
    histories = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).all()

    total_missions = len(missions)
    completed_missions = [m for m in missions if m.completed]
    completed_count = len(completed_missions)

    completion_rate = 0.0
    if total_missions > 0:
        completion_rate = round((completed_count / total_missions) * 100, 1)

    # 1. Determine learning style persona and speed
    if total_missions == 0:
        learning_style = "Exploratory Candidate"
        persona = "You are currently exploring your professional capabilities. Complete your baseline missions to establish your adaptive learning profile."
        focus = "Low-friction tasks"
        urgency = "Normal"
        suggested_adjustment = "Serve introductory resume updates and initial target goal setup."
    elif completion_rate >= 75.0:
        learning_style = "Fast Executor & Consistent Learner"
        persona = "You thrive on high-intensity time-boxed execution. The AI coach has accelerated your training loops to serve advanced technical projects."
        focus = "High-impact, advanced engineering"
        urgency = "Accelerating"
        suggested_adjustment = "Serve complex portfolio microservices and system architecture challenges (Hard)."
    elif completion_rate > 0.0:
        learning_style = "Action-oriented Exploratory"
        persona = "You take a balanced approach to skill acquisition. The AI coach balances core development tasks with easy profile optimizations."
        focus = "Balanced skills"
        urgency = "Stable"
        suggested_adjustment = "Serve a tailored mixture of Medium skill practices and Easy resume polishing tasks."
    else:
        learning_style = "Needs Encouragement"
        persona = "You are laying down foundations. The AI coach serves low-friction, high-impact tasks first to kickstart your career momentum."
        focus = "Low-friction easy wins"
        urgency = "High Encouragement"
        suggested_adjustment = "Serve low-difficulty profile updates and small-scope targeted revisions to build momentum."

    # 2. Track goal engagement
    goal_status = "General Tracker"
    if goals:
        active_goals = [g for g in goals if g.status == "On Track" or g.status == "Accelerating"]
        if active_goals:
            goal_status = "Target-Focused Master"
        else:
            goal_status = "Needs Re-Alignment"

    # 3. Resume upload frequency / smart match signals
    upload_count = len(histories)
    resume_pattern = "Steady revision"
    if upload_count > 3:
        resume_pattern = "Rapid iteration"
    elif upload_count == 0:
        resume_pattern = "No upload history"

    return {
        "learning_style": learning_style,
        "persona": persona,
        "completion_rate": completion_rate,
        "completed_count": completed_count,
        "total_missions": total_missions,
        "engagement_focus": focus,
        "coaching_urgency": urgency,
        "recommendation_adjustments": suggested_adjustment,
        "goal_engagement_type": goal_status,
        "resume_iteration_pattern": resume_pattern
    }
