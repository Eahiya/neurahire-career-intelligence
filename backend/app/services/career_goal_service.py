# backend/app/services/career_goal_service.py
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from app.db.models import CareerGoal, AnalysisHistory, IntelligenceMetadata

import logging

logger = logging.getLogger(__name__)

def get_career_goals(user_id: int, db: Session):
    """
    Fetches all active and completed career goals for a user.
    Enriches each goal with live progression, completion percentage, and remaining gaps.
    """
    goals = db.query(CareerGoal).filter(CareerGoal.user_id == user_id).all()
    
    # Enrich dynamically on fetch to ensure live scores are mapped
    latest_analysis = db.query(AnalysisHistory).filter(
        AnalysisHistory.user_id == user_id
    ).order_by(AnalysisHistory.created_at.desc()).first()
    
    latest_score = latest_analysis.ats_score if latest_analysis else 0.0
    latest_intel = db.query(IntelligenceMetadata).filter(
        IntelligenceMetadata.analysis_id == latest_analysis.id
    ).first() if latest_analysis else None
    
    remaining_gaps = latest_intel.insights.get("gaps", []) if (latest_intel and latest_intel.insights) else ["No skills parsed yet. Upload a resume."]

    enriched = []
    for goal in goals:
        # Dynamically sync score if user made progress since goal creation
        if latest_score > goal.current_score:
            goal.current_score = latest_score
            db.commit()

        # Calculate completion %
        target = goal.target_score or 85.0
        current = goal.current_score or 0.0
        completion_pct = min(100, round((current / target) * 100)) if target > 0 else 0

        # Dynamic health evaluation
        health = goal.status
        if current >= target:
            health = "Completed"
        elif latest_analysis and latest_analysis.score_delta and latest_analysis.score_delta > 5:
            health = "Accelerating"
        elif goal.deadline:
            try:
                deadline_date = datetime.strptime(goal.deadline, "%Y-%m-%d")
                days_left = (deadline_date - datetime.now()).days
                if days_left < 30 and completion_pct < 75:
                    health = "Behind"
            except ValueError:
                pass

        # Update milestones status dynamically
        milestones = goal.milestones or []
        for m in milestones:
            if m.get("title") == "Optimize Resume Alignment":
                m["status"] = "Completed" if current >= (target * 0.8) else "Pending"
            elif m.get("title") == "Reach Target Compatibility":
                m["status"] = "Completed" if current >= target else "Pending"

        enriched.append({
            "id": goal.id,
            "target_role": goal.target_role,
            "target_score": target,
            "current_score": current,
            "deadline": goal.deadline,
            "status": health,
            "completion_pct": completion_pct,
            "remaining_gaps": remaining_gaps,
            "milestones": milestones,
            "created_at": goal.created_at.isoformat() if goal.created_at else None
        })
        
    return enriched

def create_career_goal(user_id: int, target_role: str, target_score: float, deadline: str, db: Session):
    """
    Creates a new career target goal and initializes its coaching milestones.
    """
    # Grab baseline score from latest analysis if available
    latest_analysis = db.query(AnalysisHistory).filter(
        AnalysisHistory.user_id == user_id
    ).order_by(AnalysisHistory.created_at.desc()).first()
    
    current_score = latest_analysis.ats_score if latest_analysis else 0.0

    # Initialize standard progression milestones
    initial_milestones = [
        {"title": "Initialize Target Setup", "status": "Completed", "date": datetime.now(timezone.utc).strftime("%Y-%m-%d")},
        {"title": "Optimize Resume Alignment", "status": "Pending", "date": "TBD"},
        {"title": "Reach Target Compatibility", "status": "Pending", "date": "TBD"}
    ]

    new_goal = CareerGoal(
        user_id=user_id,
        target_role=target_role,
        target_score=target_score,
        current_score=current_score,
        deadline=deadline,
        status="On Track",
        milestones=initial_milestones
    )
    
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)

    try:
        from app.services.career_streak_service import record_activity
        record_activity(user_id, "goal_update", db)
    except Exception as e:
        logger.warning(f"Could not record goal_update streak activity for user {user_id}: {e}")

    # Trigger a dynamic status mapping
    return get_career_goals(user_id, db)[-1]
