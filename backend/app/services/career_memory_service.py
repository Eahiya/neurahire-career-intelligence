# backend/app/services/career_memory_service.py
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime
from app.db.models import AnalysisHistory, IntelligenceMetadata, CareerMemory, CandidateProfile
from app.database import User

def get_career_memory(user_id: int, db: Session):
    """
    Retrieves and synchronizes the CareerMemory sidecar object.
    Generates dynamic career milestones and a highly personalized Growth Story.
    """
    # 1. Fetch user data and history
    user = db.query(User).filter(User.id == user_id).first()
    user_name = user.name.split(" ")[0] if user else "Candidate"
    
    # Chronological history (oldest first for forward story evolution)
    histories = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.asc()).all()
    candidate_profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    
    # Fallback/Graceful bounds if completely new or no history
    if not histories:
        return {
            "growth_story": f"Welcome, {user_name}! Start by uploading your first resume to begin your professional growth story.",
            "milestones": [
                {
                    "title": "Welcome to NeuraHire",
                    "date": datetime.utcnow().strftime("%Y-%m-%d"),
                    "description": "Your AI-powered career memory is initialized and ready to track your growth."
                }
            ],
            "badges": ["Career Explorer"]
        }

    # Fetch corresponding intelligence metadata
    analysis_ids = [h.id for h in histories]
    intelligence_records = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id.in_(analysis_ids)).all()
    intel_map = {record.analysis_id: record for record in intelligence_records}

    # Extract target role progression
    role_progression = []
    skills_progression = []
    readiness_progression = []
    
    for h in histories:
        intel = intel_map.get(h.id)
        # Fallback role recommendation
        roles = list(h.recommended_roles) if h.recommended_roles else []
        if intel and intel.insights and intel.insights.get("role_fit"):
            roles.append(intel.insights.get("role_fit"))
        
        # Unique list of roles
        role_progression.append([r for r in roles if r and r != "Under Review" and r != "Role fit under review"])
        
        # Skills
        if intel and intel.insights:
            skills_progression.append(intel.insights.get("matched_skills", []))
        else:
            skills_progression.append([])
            
        # Readiness score
        avg_smart = intel.semantic_score if (intel and intel.semantic_score is not None) else 0
        ats = h.ats_score or 0
        readiness = round((avg_smart * 0.6) + (ats * 0.4)) if avg_smart > 0 else round(ats)
        readiness_progression.append(readiness)

    # ── PHASE 2: GENERATE MILESTONES ──
    milestones = []
    
    # First resume upload milestone
    oldest_h = histories[0]
    initial_role = role_progression[0][0] if (role_progression and role_progression[0]) else "Target Role"
    milestones.append({
        "title": "First Resume Analyzed",
        "date": oldest_h.created_at.strftime("%Y-%m-%d"),
        "description": f"Uploaded initial resume version for analysis of {initial_role} roles."
    })
    
    # Check for Readiness improvements
    max_readiness = max(readiness_progression) if readiness_progression else 0
    if max_readiness > 80:
        # Find when it crossed 80
        for idx, score in enumerate(readiness_progression):
            if score >= 80:
                milestones.append({
                    "title": "High Readiness Unlocked",
                    "date": histories[idx].created_at.strftime("%Y-%m-%d"),
                    "description": f"Reached a professional readiness level of {score}/100."
                })
                break
                
    # Skill additions milestones
    if len(skills_progression) >= 2:
        initial_skills = set(skills_progression[0])
        subsequent_skills = set()
        for idx in range(1, len(skills_progression)):
            subsequent_skills.update(skills_progression[idx])
            
        new_skills = subsequent_skills - initial_skills
        if new_skills:
            milestones.append({
                "title": "Added Key Core Skills",
                "date": histories[-1].created_at.strftime("%Y-%m-%d"),
                "description": f"Expanded expertise by demonstrating proficiency in: {', '.join(list(new_skills)[:3])}."
            })
            
    # Momentum milestones
    if len(readiness_progression) >= 2 and readiness_progression[-1] > readiness_progression[0]:
        milestones.append({
            "title": "Accelerated Career Momentum",
            "date": histories[-1].created_at.strftime("%Y-%m-%d"),
            "description": f"Improved readiness score by {readiness_progression[-1] - readiness_progression[0]}% across revisions."
        })

    # ── PHASE 3: GENERATE GROWTH STORY ──
    first_role = initial_role
    last_role = role_progression[-1][0] if (role_progression and role_progression[-1]) else first_role
    
    if len(histories) == 1:
        growth_story = f"{user_name} initiated their professional mapping track for {first_role} roles, securing a solid starting readiness of {readiness_progression[0]}%."
    else:
        score_diff = readiness_progression[-1] - readiness_progression[0]
        if first_role != last_role:
            growth_story = f"{user_name} started their career track aligning towards {first_role} roles, and has successfully transitioned focus toward higher-fit {last_role} roles, showing highly versatile adaptability."
        elif score_diff > 5:
            growth_story = f"{user_name} has steadily developed alignment toward {last_role} roles, raising their aggregate Smart Match compatibility by {score_diff}% through revisions."
        else:
            growth_story = f"{user_name} is consistently solidifying expert-level alignment toward {last_role} roles with a highly focused development track."

    # Progress badges based on milestones/history
    badges = ["Career Explorer"]
    if len(histories) > 1:
        badges.append("Fast Improver")
    if max_readiness > 80:
        badges.append("High Achiever")
    if len(skills_progression[-1]) > 5:
        badges.append("Skill Collector")

    # ── SIDE CAR PERSISTENCE ──
    memory_record = db.query(CareerMemory).filter(CareerMemory.user_id == user_id).first()
    if not memory_record:
        memory_record = CareerMemory(
            user_id=user_id,
            target_roles_history=[r[0] for r in role_progression if r],
            skills_history=skills_progression,
            career_readiness_history=readiness_progression,
            career_momentum_history=[f"Score: {s}%" for s in readiness_progression],
            resume_versions=[h.resume_name for h in histories],
            milestones=milestones
        )
        db.add(memory_record)
    else:
        memory_record.target_roles_history = [r[0] for r in role_progression if r]
        memory_record.skills_history = skills_progression
        memory_record.career_readiness_history = readiness_progression
        memory_record.resume_versions = [h.resume_name for h in histories]
        memory_record.milestones = milestones
    
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        # Non-blocking, continue with dynamic values

    return {
        "growth_story": growth_story,
        "milestones": milestones,
        "badges": badges
    }
