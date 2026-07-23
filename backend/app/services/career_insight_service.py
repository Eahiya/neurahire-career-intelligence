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

    raw.extend(_generate_live_notifications(user_id, db))

    return deduplicate_and_rank_insights(raw)


def _generate_live_notifications(user_id: int, db: Session) -> list:
    """Inject dynamic notifications from streaks, achievements, and missions."""
    notifs = []
    now_iso = datetime.now(timezone.utc).isoformat()

    try:
        from app.db.models import CareerStreak
        streak = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
        if streak:
            if streak.current_streak >= 7:
                notifs.append({
                    "id": f"streak-{streak.current_streak}",
                    "type": "streak",
                    "title": f"{streak.current_streak}-Day Career Streak!",
                    "message": f"You've been active for {streak.current_streak} consecutive days. Your longest streak is {streak.longest_streak} days.",
                    "priority": "high" if streak.current_streak >= 30 else "medium",
                    "read": False,
                    "created_at": streak.last_activity.isoformat() if streak.last_activity else now_iso,
                })
            elif streak.current_streak >= 3:
                notifs.append({
                    "id": f"streak-{streak.current_streak}",
                    "type": "streak",
                    "title": f"{streak.current_streak}-Day Streak Active",
                    "message": "Keep the momentum going! Come back tomorrow to extend your streak.",
                    "priority": "low",
                    "read": False,
                    "created_at": streak.last_activity.isoformat() if streak.last_activity else now_iso,
                })
    except Exception:
        pass

    try:
        from app.db.models import Achievement
        recent_achievements = (
            db.query(Achievement)
            .filter(Achievement.user_id == user_id, Achievement.unlocked == True)
            .order_by(Achievement.unlocked_at.desc())
            .limit(3)
            .all()
        )
        for ach in recent_achievements:
            if ach.unlocked_at:
                delta = (datetime.now(timezone.utc) - ach.unlocked_at).days
                if delta <= 7:
                    notifs.append({
                        "id": f"ach-{ach.id}",
                        "type": "achievement",
                        "title": f"Achievement Unlocked: {ach.title}",
                        "message": ach.description or "You earned a new career achievement!",
                        "priority": "medium",
                        "read": False,
                        "created_at": ach.unlocked_at.isoformat(),
                    })
    except Exception:
        pass

    try:
        from app.db.models import WeeklyMission
        pending_missions = (
            db.query(WeeklyMission)
            .filter(
                WeeklyMission.user_id == user_id,
                WeeklyMission.completed == False,
            )
            .limit(2)
            .all()
        )
        for m in pending_missions:
            notifs.append({
                "id": f"mission-{m.id}",
                "type": "mission",
                "title": f"Mission: {m.title}",
                "message": m.description or "Complete this mission to earn XP and boost your career readiness.",
                "priority": "low",
                "read": False,
                "created_at": m.created_at.isoformat() if m.created_at else now_iso,
            })
    except Exception:
        pass

    try:
        from app.db.models import DSAProfile
        dsa = db.query(DSAProfile).filter(DSAProfile.user_id == user_id).first()
        if dsa and dsa.current_streak and dsa.current_streak >= 5:
            notifs.append({
                "id": f"dsa-streak-{dsa.current_streak}",
                "type": "streak",
                "title": f"DSA {dsa.current_streak}-Day Coding Streak!",
                "message": f"You've solved problems {dsa.current_streak} days in a row. Total solved: {dsa.total_solved or 0}.",
                "priority": "medium",
                "read": False,
                "created_at": now_iso,
            })
    except Exception:
        pass

    return notifs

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
