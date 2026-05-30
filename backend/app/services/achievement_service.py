# backend/app/services/achievement_service.py
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import json
from app.db.models import (
    CareerAchievement,
    AnalysisHistory,
    CareerMission,
    CandidateProfile,
    CareerGoal,
    CareerMemory,
    CareerInsight,
    CareerStreak
)

ACHIEVEMENT_DEFINITIONS = {
    "first_upload": {
        "title": "Launch Sequence Initiated",
        "description": "Uploaded your first resume and established your career launchpad.",
        "rarity": "Common",
        "badge_icon": "rocket"
    },
    "smart_match_80": {
        "title": "Elite Target Alignment",
        "description": "Achieved a compatibility match score above 80% for a target role.",
        "rarity": "Rare",
        "badge_icon": "target"
    },
    "missions_completed": {
        "title": "Execution Specialist",
        "description": "Completed 3 or more weekly career accelerator micro-missions.",
        "rarity": "Rare",
        "badge_icon": "check-circle"
    },
    "momentum_improving": {
        "title": "Career Hyperdrive",
        "description": "Unlocked an improving or accelerating career growth momentum trajectory.",
        "rarity": "Epic",
        "badge_icon": "zap"
    },
    "sql_added": {
        "title": "Structured Query Commander",
        "description": "Successfully added SQL or data querying proficiencies to your resume inventory.",
        "rarity": "Common",
        "badge_icon": "database"
    },
    "goal_completed": {
        "title": "Summit Conquered",
        "description": "Fully met or exceeded the requirements of a defined career target goal.",
        "rarity": "Legendary",
        "badge_icon": "trophy"
    },
    "streak_10": {
        "title": "Unstoppable Learner",
        "description": "Maintained a high-frequency learning or profile iteration streak.",
        "rarity": "Legendary",
        "badge_icon": "flame"
    },
    "streak_3": {
        "title": "Consistency Catalyst",
        "description": "Maintained a career growth habit for 3 consecutive days.",
        "rarity": "Common",
        "badge_icon": "zap"
    },
    "streak_7": {
        "title": "Habit Builder",
        "description": "Maintained a career growth habit for 7 consecutive days.",
        "rarity": "Rare",
        "badge_icon": "shield"
    },
    "streak_30": {
        "title": "Consistency King",
        "description": "Maintained an epic career growth habit for 30 consecutive days.",
        "rarity": "Legendary",
        "badge_icon": "trophy"
    }
}

def get_user_achievements(user_id: int, db: Session):
    """
    Fetches all unlocked achievements for a user.
    Runs an evaluation pass first to ensure all qualified achievements are unlocked.
    """
    # Run evaluation pass to catch any new qualifiers
    evaluate_and_unlock_achievements(user_id, db)

    achievements = db.query(CareerAchievement).filter(
        CareerAchievement.user_id == user_id
    ).order_by(CareerAchievement.unlocked_at.desc()).all()

    return [{
        "id": a.id,
        "type": a.type,
        "title": a.title,
        "description": a.description,
        "rarity": a.rarity,
        "badge_icon": a.badge_icon,
        "unlocked_at": a.unlocked_at.isoformat() if a.unlocked_at else None
    } for a in achievements]

def evaluate_and_unlock_achievements(user_id: int, db: Session):
    """
    Evaluates user telemetry against achievement requirements.
    Unlocks qualified achievements and writes proactive notifications.
    """
    # 1. Fetch already unlocked types to prevent duplicate execution/writing
    unlocked_types = {
        a.type for a in db.query(CareerAchievement.type).filter(
            CareerAchievement.user_id == user_id
        ).all()
    }

    # 2. Gather user telemetry datasets
    analyses = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).all()
    missions = db.query(CareerMission).filter(CareerMission.user_id == user_id).all()
    goals = db.query(CareerGoal).filter(CareerGoal.user_id == user_id).all()
    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    memory = db.query(CareerMemory).filter(CareerMemory.user_id == user_id).first()

    unlocked_this_session = []

    # Helper function to perform unlock
    def unlock(ach_type: str):
        if ach_type in unlocked_types:
            return
        
        definition = ACHIEVEMENT_DEFINITIONS.get(ach_type)
        if not definition:
            return

        new_ach = CareerAchievement(
            user_id=user_id,
            type=ach_type,
            title=definition["title"],
            description=definition["description"],
            rarity=definition["rarity"],
            badge_icon=definition["badge_icon"]
        )
        db.add(new_ach)
        unlocked_types.add(ach_type)
        unlocked_this_session.append(definition)

        # Notify the user via CareerInsight
        new_insight = CareerInsight(
            user_id=user_id,
            type="milestone",
            title=f"🏆 Achievement Unlocked: {definition['title']}",
            message=f"Spectacular job! You earned the '{definition['title']}' badge: {definition['description']}",
            priority="high"
        )
        db.add(new_insight)

    # --- EVALUATION RULES ---

    # RULE 1: First Resume Upload
    if len(analyses) >= 1:
        unlock("first_upload")

    # RULE 2: Smart Match > 80
    highest_score = 0.0
    for analysis in analyses:
        score = analysis.ats_score or 0.0
        if score > highest_score:
            highest_score = score
    for goal in goals:
        if goal.current_score > highest_score:
            highest_score = goal.current_score
    if highest_score >= 80.0:
        unlock("smart_match_80")

    # RULE 3: 3 Weekly Missions Completed
    completed_missions = sum(1 for m in missions if m.completed)
    if completed_missions >= 3:
        unlock("missions_completed")

    # RULE 4: Career Momentum Improving
    momentum_improving = False
    if memory and memory.career_momentum_history:
        # Check elements in momentum history
        try:
            hist = memory.career_momentum_history
            if isinstance(hist, str):
                hist = json.loads(hist)
            if any(m in ["Improving", "Accelerating"] for m in hist):
                momentum_improving = True
        except:
            pass
    # Or check if any recent analysis showed positive score delta
    if any((a.score_delta or 0.0) > 0 for a in analyses):
        momentum_improving = True

    if momentum_improving:
        unlock("momentum_improving")

    # RULE 5: SQL Skill Added
    has_sql = False
    # Check CandidateProfile skills
    if profile and profile.skills_summary:
        try:
            skills = profile.skills_summary
            if isinstance(skills, str):
                skills = json.loads(skills)
            # Support list or dict formats
            if isinstance(skills, list):
                if any("sql" in str(s).lower() for s in skills):
                    has_sql = True
            elif isinstance(skills, dict):
                for category, skill_list in skills.items():
                    if isinstance(skill_list, list) and any("sql" in str(s).lower() for s in skill_list):
                        has_sql = True
        except:
            pass
    
    # Also check memory skills history or analysis history text if needed
    if memory and memory.skills_history:
        try:
            shist = memory.skills_history
            if isinstance(shist, str):
                shist = json.loads(shist)
            if any("sql" in str(s).lower() for s in shist):
                has_sql = True
        except:
            pass

    if has_sql:
        unlock("sql_added")

    # RULE 6: Goal Completed
    goal_completed = False
    for goal in goals:
        if goal.current_score >= goal.target_score:
            goal_completed = True
        if goal.status == "Completed":
            goal_completed = True
        # Check milestone statuses
        if goal.milestones:
            try:
                milestones = goal.milestones
                if isinstance(milestones, str):
                    milestones = json.loads(milestones)
                if isinstance(milestones, list) and all(m.get("status") == "completed" for m in milestones if m):
                    goal_completed = True
            except:
                pass

    if goal_completed:
        unlock("goal_completed")

    # RULE 7: Streak 10 (Simplified for engagement: 3 uploads OR 3 missions completed)
    has_streak = False
    distinct_dates = set()
    for analysis in analyses:
        if analysis.created_at:
            distinct_dates.add(analysis.created_at.date())
    if len(distinct_dates) >= 3 or len(analyses) >= 3 or completed_missions >= 3:
        has_streak = True

    if has_streak:
        unlock("streak_10")

    # RULE 8: CareerStreak Milestones
    streak_rec = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
    if streak_rec:
        if streak_rec.longest_streak >= 3:
            unlock("streak_3")
        if streak_rec.longest_streak >= 7:
            unlock("streak_7")
        if streak_rec.longest_streak >= 30:
            unlock("streak_30")

    # Commit any newly unlocked achievements
    if unlocked_this_session:
        db.commit()
        try:
            # Update last activity type to achievement_unlock without deep recursion
            streak_rec = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
            if streak_rec:
                from datetime import datetime, timezone
                streak_rec.last_activity = datetime.now(timezone.utc)
                streak_rec.activity_type = "achievement_unlock"
                db.commit()
        except Exception:
            pass

    return unlocked_this_session
