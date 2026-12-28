# backend/app/services/career_mission_service.py
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from app.db.models import CareerMission, CareerGoal, CandidateProfile
from app.services.market_intelligence_service import get_market_intelligence

import logging

logger = logging.getLogger(__name__)

def generate_dynamic_missions(user_id: int, db: Session) -> list:
    """
    Generates dynamic, highly personalized weekly missions based on:
    - User's defined career goals
    - Market intelligence gaps
    - Profile status / lack of resume uploads
    """
    # 1. Gather context
    goals = db.query(CareerGoal).filter(CareerGoal.user_id == user_id).all()
    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    
    # Check if they have market gaps
    market_gaps = []
    primary_role = "General Engineering"
    try:
        intel = get_market_intelligence(user_id, db)
        market_gaps = intel.get("market_gaps", [])
        primary_role = intel.get("target_role", "General Engineering")
    except Exception:
        pass

    missions_to_create = []

    # 2. Gather adaptive behavior signals
    from app.services.adaptive_learning_service import analyze_user_behavior
    behavior = analyze_user_behavior(user_id, db)
    learning_style = behavior.get("learning_style", "Exploratory Candidate")

    # Case A: Totally new user (no resume upload or profile goals)
    if not profile and not goals:
        missions_to_create = [
            {
                "title": "Upload your updated resume",
                "reason": "Initialize NeuraHire's AI indexing algorithms to track your professional trajectory.",
                "impact": "Unlocks career momentum scoring, readiness projection models, and matching tools.",
                "difficulty": "Easy",
                "estimated_time": "30 mins",
                "mission_score": 60
            },
            {
                "title": "Define your first Target Career Goal",
                "reason": "Specify target roles and readiness thresholds to receive tailored skill training pathways.",
                "impact": "Establishes a baseline target score (e.g. 85%) for the AI coaching copilot to track.",
                "difficulty": "Easy",
                "estimated_time": "15 mins",
                "mission_score": 50
            },
            {
                "title": "Complete fundamental SQL joins practice",
                "reason": "Bridge critical data structure gaps common in general development and analytics tracks.",
                "impact": "Improves data management baseline compatibility score up to +12%.",
                "difficulty": "Medium",
                "estimated_time": "2 hours",
                "mission_score": 75
            }
        ]
    else:
        # Case B: Evolving candidate with goals/market gaps
        # Let's map target role specific missions or gaps
        
        # 1. Mission based on Market Gap
        if market_gaps:
            gap_skill = market_gaps[0]
            missions_to_create.append({
                "title": f"Build a portfolio project showcasing {gap_skill}",
                "reason": f"Bridge the critical skill gap in '{gap_skill}' identified against current '{primary_role}' market demand.",
                "impact": "Directly resolves active ATS intelligence gaps, enhancing match ranking by +15%.",
                "difficulty": "Hard",
                "estimated_time": "6 hours",
                "mission_score": 90
            })
        else:
            # Fallback high impact skill project
            missions_to_create.append({
                "title": "Implement FastAPI connection pooling microservice",
                "reason": "Verify async concurrency capabilities in advanced enterprise backend routing.",
                "impact": "Boosts system design and scalability alignment indicator metrics.",
                "difficulty": "Hard",
                "estimated_time": "5 hours",
                "mission_score": 85
            })

        # 2. Mission based on Goal / Practice
        if goals:
            target_g = goals[0]
            missions_to_create.append({
                "title": f"Conduct mock technical interview practice for {target_g.target_role}",
                "reason": f"Accelerate alignment to hit your targeted {target_g.target_score}% matching benchmark.",
                "impact": "Refines communication clarity and technical reasoning confidence metrics.",
                "difficulty": "Medium",
                "estimated_time": "3 hours",
                "mission_score": 80
            })
        else:
            missions_to_create.append({
                "title": "Complete SQL analytics and window functions training",
                "reason": "Enhance comparative data querying capabilities required across modern analytics tracks.",
                "impact": "Provides a robust technical foundation for advanced business intelligence.",
                "difficulty": "Medium",
                "estimated_time": "3 hours",
                "mission_score": 70
            })

        # 3. Resume / Profile polishing mission
        missions_to_create.append({
            "title": "Optimize resume keywords using smart match history",
            "reason": "Address identified vocabulary weaknesses highlighted in your previous analysis reports.",
            "impact": "Directly elevates ATS readability indexes and keyword alignment algorithms.",
            "difficulty": "Easy",
            "estimated_time": "1 hour",
            "mission_score": 65
        })

    # Apply learning style adjustments dynamically
    adjusted_missions = []
    for m in missions_to_create:
        title = m["title"]
        reason = m["reason"]
        difficulty = m["difficulty"]
        est_time = m["estimated_time"]
        score = m["mission_score"]
        
        if learning_style == "Needs Encouragement":
            # Encourage low-friction wins
            if difficulty == "Hard":
                difficulty = "Medium"
                est_time = "2 hours"
                score = max(50, score - 10)
            title = f"🌟 [Quick Win] {title}"
            reason = f"Highly encouraged step: {reason}"
        elif learning_style == "Fast Executor & Consistent Learner":
            # Scale up the challenge
            if difficulty == "Easy":
                difficulty = "Medium"
                est_time = "2 hours"
                score = min(100, score + 10)
            title = f"🔥 [Challenge] {title}"
            reason = f"Advanced sprint target: {reason}"
            
        adjusted_missions.append({
            "title": title,
            "reason": reason,
            "impact": m["impact"],
            "difficulty": difficulty,
            "estimated_time": est_time,
            "mission_score": score
        })
    missions_to_create = adjusted_missions

    # Bulk insert missions into the DB
    db_missions = []
    for m in missions_to_create:
        new_m = CareerMission(
            user_id=user_id,
            title=m["title"],
            reason=m["reason"],
            impact=m["impact"],
            difficulty=m["difficulty"],
            estimated_time=m["estimated_time"],
            mission_score=m["mission_score"],
            completed=False
        )
        db.add(new_m)
        db_missions.append(new_m)
    
    db.commit()
    # Refresh all objects
    for m in db_missions:
        db.refresh(m)

    return db_missions

def get_weekly_missions(user_id: int, db: Session) -> list:
    """
    Returns weekly missions for a given user.
    If no active/completed missions exist, dynamically populates them.
    """
    missions = db.query(CareerMission).filter(CareerMission.user_id == user_id).all()
    if not missions:
        return generate_dynamic_missions(user_id, db)
    return missions

def mark_mission_complete(user_id: int, mission_id: int, db: Session) -> CareerMission:
    """
    Marks an active weekly career mission as completed.
    """
    mission = db.query(CareerMission).filter(
        CareerMission.id == mission_id,
        CareerMission.user_id == user_id
    ).first()
    
    if mission:
        mission.completed = True
        mission.completed_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(mission)
        
        try:
            from app.services.career_streak_service import record_activity
            record_activity(user_id, "mission_complete", db)
        except Exception as e:
            logger.warning(f"Could not record mission_complete streak activity for user {user_id}: {e}")
            
        return mission
    return None
