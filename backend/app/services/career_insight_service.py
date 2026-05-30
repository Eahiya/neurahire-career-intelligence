# backend/app/services/career_insight_service.py
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from app.db.models import CareerInsight, AnalysisHistory, CareerGoal
from app.services.insight_ranking_service import deduplicate_and_rank_insights, calculate_importance_score, generate_why_this_matters

def get_career_insights(user_id: int, db: Session):
    """
    Fetches all proactive career coaching insights for a user.
    Generates dynamic coaching alerts if database record is fresh or empty.
    Ranks and deduplicates insights to prevent fatigue.
    """
    insights = db.query(CareerInsight).filter(
        CareerInsight.user_id == user_id
    ).order_by(CareerInsight.created_at.desc()).all()

    # Dynamic Coaching Generator for fresh empty states
    if not insights:
        # Check latest analysis history for context
        latest_analysis = db.query(AnalysisHistory).filter(
            AnalysisHistory.user_id == user_id
        ).order_by(AnalysisHistory.created_at.desc()).first()

        initial_alerts = []
        if not latest_analysis:
            initial_alerts.append(
                CareerInsight(
                    user_id=user_id,
                    type="milestone",
                    title="Coaching Engine Initialized",
                    message="Welcome to NeuraHire! Start by uploading your resume to unlock real-time compatibility coaching.",
                    priority="high"
                )
            )
        else:
            initial_alerts.append(
                CareerInsight(
                    user_id=user_id,
                    type="readiness",
                    title="Compatibility Tracker Enabled",
                    message=f"Awesome work! Your base resume alignment score is established at {round(latest_analysis.ats_score)}%.",
                    priority="medium"
                )
            )
            initial_alerts.append(
                CareerInsight(
                    user_id=user_id,
                    type="skill_detected",
                    title="Skills Analytics Synced",
                    message="Your core engineering proficiencies have been parsed successfully. Focus on bridging secondary gaps.",
                    priority="low"
                )
            )

        for alert in initial_alerts:
            db.add(alert)
        db.commit()

        # Re-query newly created insights
        insights = db.query(CareerInsight).filter(
            CareerInsight.user_id == user_id
        ).order_by(CareerInsight.created_at.desc()).all()

    raw = [{
        "id": i.id,
        "type": i.type,
        "title": i.title,
        "message": i.message,
        "priority": i.priority,
        "read": i.read,
        "created_at": i.created_at.isoformat() if i.created_at else None
    } for i in insights]

    return deduplicate_and_rank_insights(raw)

def mark_insight_read(user_id: int, insight_id: int, db: Session):
    """
    Marks a career notification insight as read.
    """
    insight = db.query(CareerInsight).filter(
        CareerInsight.user_id == user_id,
        CareerInsight.id == insight_id
    ).first()

    if not insight:
        return None

    insight.read = True
    db.commit()
    db.refresh(insight)

    res = {
        "id": insight.id,
        "type": insight.type,
        "title": insight.title,
        "message": insight.message,
        "priority": insight.priority,
        "read": insight.read,
        "created_at": insight.created_at.isoformat() if insight.created_at else None
    }
    res["importance_score"] = calculate_importance_score(res)
    res["why_this_matters"] = generate_why_this_matters(res)
    return res

def generate_proactive_insight(user_id: int, insight_type: str, title: str, message: str, priority: str, db: Session):
    """
    Dynamically publishes a proactive notification alert to the ledger.
    """
    new_insight = CareerInsight(
        user_id=user_id,
        type=insight_type,
        title=title,
        message=message,
        priority=priority
    )
    db.add(new_insight)
    db.commit()
    db.refresh(new_insight)
    return new_insight
