# backend/app/services/career_profile_service.py
from sqlalchemy.orm import Session
from sqlalchemy import desc
from collections import Counter

from app.db.models import AnalysisHistory, IntelligenceMetadata, CandidateProfile
from app.services.career_growth_engine import generate_career_growth_insights
from app.services.career_memory_service import get_career_memory

import logging

logger = logging.getLogger(__name__)

def get_career_profile(user_id: int, db: Session):
    try:
        from app.services.career_streak_service import record_activity
        record_activity(user_id, "profile_progress", db)
    except Exception as e:
        logger.warning(f"Could not record profile_progress streak activity for user {user_id}: {e}")

    # Fetch all history for user
    histories = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(desc(AnalysisHistory.created_at)).all()
    
    # Check if there is a CandidateProfile sidecar object
    candidate_profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    
    # Phase 6: Graceful fallback if completely unavailable
    if not histories and not candidate_profile:
        return {
            "snapshot": {
                "career_readiness": 0, 
                "avg_smart_match": 0, 
                "top_roles": ["Get started by uploading your resume for career intelligence!"], 
                "confidence_trend": "No data"
            },
            "skills_intelligence": {
                "top_skills": [], 
                "skill_frequency": {}, 
                "growth_estimate": "N/A"
            },
            "resume_timeline": [],
            "learning_recommendations": [],
            "user_info": {
                "bio": "Welcome to NeuraHire!", 
                "linkedin": "", 
                "github": ""
            },
            "growth_insights": {
                "next_best_actions": [],
                "readiness_projection": { "current": 0, "projected": 0, "confidence": "Low" },
                "career_momentum": { "status": "N/A", "reason": "Upload a resume for career intelligence to calculate momentum." }
            },
            "career_journey": {
                "growth_story": "Welcome to NeuraHire! Start by uploading your resume for career intelligence to begin your professional growth story.",
                "milestones": [
                    {
                        "title": "Welcome to NeuraHire",
                        "date": "2026-05-17",
                        "description": "Your AI-powered career memory is initialized and ready to track your growth."
                    }
                ],
                "badges": ["Career Explorer"]
            }
        }

    analysis_ids = [h.id for h in histories]
    intelligence_records = []
    if analysis_ids:
        intelligence_records = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id.in_(analysis_ids)).all()
    intel_map = {record.analysis_id: record for record in intelligence_records}
    
    # Phase 2: Career Snapshot
    total_semantic = 0
    intel_count = 0
    all_roles = []
    
    for h in histories:
        if h.recommended_roles:
            all_roles.extend(h.recommended_roles)
        intel = intel_map.get(h.id)
        if intel and intel.semantic_score is not None:
            total_semantic += intel.semantic_score
            intel_count += 1
            if intel.insights and intel.insights.get("role_fit"):
                fit = intel.insights.get("role_fit")
                if fit and fit != "Role fit under review" and fit != "Under Review":
                    all_roles.append(fit)
                    
    # Target roles from sidecar
    if candidate_profile and candidate_profile.target_roles:
        all_roles.extend(candidate_profile.target_roles)
                
    avg_smart_match = round(total_semantic / intel_count, 1) if intel_count > 0 else 0
    role_counter = Counter(all_roles)
    top_roles = [role for role, count in role_counter.most_common(3)]
    
    avg_ats = sum((h.ats_score or 0) for h in histories) / len(histories) if histories else 0
    career_readiness = round((avg_smart_match * 0.6) + (avg_ats * 0.4)) if intel_count > 0 else round(avg_ats)
    
    # Phase 3: Skills Intelligence
    all_matched_skills = []
    all_gaps = []
    
    for intel in intelligence_records:
        if intel.insights:
            matched = intel.insights.get("matched_skills", [])
            all_matched_skills.extend(matched)
            gaps = intel.insights.get("gaps", [])
            all_gaps.extend(gaps)

    # Use candidate profile skills if available to supplement
    if candidate_profile and candidate_profile.skills_summary:
        if isinstance(candidate_profile.skills_summary, list):
            all_matched_skills.extend(candidate_profile.skills_summary)

    skill_frequency = dict(Counter(all_matched_skills).most_common(5))
    top_skills = list(skill_frequency.keys())
    
    growth_estimate = "High" if len(histories) >= 2 and career_readiness > 70 else "Medium" if histories else "New"
    
    # Phase 4: Resume Timeline
    timeline = []
    for h in histories:
        intel = intel_map.get(h.id)
        timeline.append({
            "id": h.id,
            "date": h.created_at.isoformat(),
            "name": h.resume_name or f"Resume #{h.id}",
            "ats_score": h.ats_score or 0,
            "smart_match": intel.semantic_score if intel else None
        })
        
    # Phase 5: Learning Recommendations
    gap_counter = Counter(all_gaps)
    top_gaps = [gap for gap, count in gap_counter.most_common(4)]
    
    recommendations = []
    for gap in top_gaps:
        recommendations.append({
            "topic": gap,
            "reason": "Frequently identified as a gap in your target roles.",
            "action": f"Consider exploring courses or projects involving {gap}."
        })
        
    # Basic user info from sidecar
    user_info = {
        "bio": candidate_profile.bio if candidate_profile and candidate_profile.bio else "Ready to analyze your career trajectory.",
        "linkedin": candidate_profile.linkedin_url if candidate_profile else "",
        "github": candidate_profile.github_url if candidate_profile else ""
    }
    
    growth_insights = generate_career_growth_insights(
        timeline=timeline,
        skill_gaps=top_gaps,
        target_roles=top_roles,
        current_readiness=career_readiness
    )

    career_journey = get_career_memory(user_id, db)
        
    return {
        "snapshot": {
            "career_readiness": career_readiness,
            "avg_smart_match": avg_smart_match,
            "top_roles": top_roles,
            "confidence_trend": "Improving" if intel_count > 1 and histories[0].ats_score >= histories[-1].ats_score else "Stable" if intel_count > 0 else "N/A"
        },
        "skills_intelligence": {
            "top_skills": top_skills,
            "skill_frequency": skill_frequency,
            "growth_estimate": growth_estimate
        },
        "resume_timeline": timeline,
        "learning_recommendations": recommendations,
        "user_info": user_info,
        "growth_insights": growth_insights,
        "career_journey": career_journey
      }
