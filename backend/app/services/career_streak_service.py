# backend/app/services/career_streak_service.py
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta
import json
from app.db.models import CareerStreak, CareerInsight, CareerAchievement
from app.services.achievement_service import evaluate_and_unlock_achievements

def get_streak(user_id: int, db: Session) -> CareerStreak:
    """
    Fetches the active CareerStreak for a user.
    Automatically resets current_streak if the habit is broken (days_diff > 1).
    """
    streak = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
    
    if not streak:
        from sqlalchemy.exc import IntegrityError
        try:
            # Create an empty record to avoid null reference issues on frontend
            streak = CareerStreak(
                user_id=user_id,
                current_streak=0,
                longest_streak=0,
                last_activity=None,
                activity_type=None,
                milestones=[]
            )
            db.add(streak)
            db.commit()
            db.refresh(streak)
            return streak
        except IntegrityError:
            db.rollback()
            # Retrieve the streak created by the winning concurrent request
            streak = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
            if streak:
                return streak
            raise

    # Check if the streak is broken (more than 1 calendar day since last activity)
    if streak.last_activity:
        now_utc = datetime.now(timezone.utc)
        now_date = now_utc.date()
        
        last_act = streak.last_activity
        if last_act.tzinfo is None:
            last_act = last_act.replace(tzinfo=timezone.utc)
        last_date = last_act.date()
        
        days_diff = (now_date - last_date).days
        
        if days_diff > 1:
            # Habit broken: reset current streak but preserve longest_streak
            streak.current_streak = 0
            db.commit()
            db.refresh(streak)

    return streak

def record_activity(user_id: int, activity_type: str, db: Session) -> CareerStreak:
    """
    Records a new consistency action/activity.
    Calculates calendar day streak progression and updates milestones & achievements.
    """
    streak = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
    now_utc = datetime.now(timezone.utc)
    now_date = now_utc.date()

    if not streak:
        from sqlalchemy.exc import IntegrityError
        try:
            # Create new streak record
            streak = CareerStreak(
                user_id=user_id,
                current_streak=1,
                longest_streak=1,
                last_activity=now_utc,
                activity_type=activity_type,
                milestones=[]
            )
            db.add(streak)
            db.commit()
            db.refresh(streak)
            
            # Trigger proactive coaching alert for streak inception
            _create_streak_insight(user_id, 1, db)
            
            # Sync achievements
            evaluate_and_unlock_achievements(user_id, db)
            return streak
        except IntegrityError:
            db.rollback()
            # Retrieve the streak created by the winning concurrent request
            streak = db.query(CareerStreak).filter(CareerStreak.user_id == user_id).first()
            if not streak:
                raise

    # Check time delta with last activity
    if streak.last_activity:
        last_act = streak.last_activity
        if last_act.tzinfo is None:
            last_act = last_act.replace(tzinfo=timezone.utc)
        last_date = last_act.date()
        
        days_diff = (now_date - last_date).days
    else:
        days_diff = 999 # Treat as brand new streak

    if days_diff <= 0:
        # Same day: update last activity timestamp and type, but don't increment streak
        streak.last_activity = now_utc
        streak.activity_type = activity_type
        db.commit()
    elif days_diff == 1:
        # Consecutive day: increment streak!
        streak.current_streak += 1
        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak
            
        streak.last_activity = now_utc
        streak.activity_type = activity_type
        
        # Check milestones progression
        _check_streak_milestones(user_id, streak, db)
        
        db.commit()
    else:
        # Habit broken: reset current streak back to 1
        streak.current_streak = 1
        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak
        streak.last_activity = now_utc
        streak.activity_type = activity_type
        
        db.commit()

    db.refresh(streak)
    
    # Evaluate achievements (Phase 5 achievement triggers)
    evaluate_and_unlock_achievements(user_id, db)
    
    return streak

def _check_streak_milestones(user_id: int, streak: CareerStreak, db: Session):
    """
    Checks if new streak milestones are reached and logs coaching insights.
    """
    current = streak.current_streak
    miles = streak.milestones or []
    
    # Support list serialization
    if isinstance(miles, str):
        try:
            miles = json.loads(miles)
        except:
            miles = []

    if current in [3, 7, 30] and current not in miles:
        miles.append(current)
        streak.milestones = miles
        
        # Log proactive coaching alert
        _create_streak_insight(user_id, current, db)

def _create_streak_insight(user_id: int, streak_count: int, db: Session):
    """
    Saves a beautifully curated, proactive coaching insight about the streak consistency.
    """
    if streak_count == 1:
        title = "🔥 Habit Loop Activated"
        message = "NeuraHire Coach has detected active career momentum initialization! Consistency is the number one secret to professional acceleration."
        priority = "low"
    elif streak_count == 3:
        title = "⚡ 3-Day Momentum Streak!"
        message = "Consistency Catalyst! You've maintained a career habit for 3 consecutive days. Your professional trajectory is starting to glow."
        priority = "medium"
    elif streak_count == 7:
        title = "🛡️ 7-Day Consistency Master"
        message = "Exceptional habit building! You've locked in a full week of consistent actions. NeuraHire Coach predicts a massive readiness leap."
        priority = "high"
    elif streak_count == 30:
        title = "🏆 30-Day Consistency King!"
        message = "Monumental achievement! 30 days of consecutive career development updates. You have successfully conquered the Consistency Summit!"
        priority = "high"
    else:
        title = f"🔥 {streak_count}-Day Career Streak!"
        message = f"Incredible dedication! You have maintained your career acceleration streak for {streak_count} consecutive days."
        priority = "medium"

    insight = CareerInsight(
        user_id=user_id,
        type="momentum",
        title=title,
        message=message,
        priority=priority,
        read=False
    )
    db.add(insight)
    db.commit()
