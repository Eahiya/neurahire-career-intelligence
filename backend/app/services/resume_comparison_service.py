# backend/app/services/resume_comparison_service.py
from sqlalchemy.orm import Session
from app.db.models import AnalysisHistory, IntelligenceMetadata

def normalize_score(score):
    if score is None:
        return 0
    if 0.0 < score <= 1.0:
        return score * 100
    return score

def compare_resumes(user_id: int, db: Session, prev_id: int = None, curr_id: int = None):
    """
    Compares two historical resume analyses for a user to track competency progression.
    If no explicit IDs are supplied, defaults to comparing the two most recent uploads.
    """
    # 1. Fetch historical records
    histories = db.query(AnalysisHistory).filter(
        AnalysisHistory.user_id == user_id
    ).order_by(AnalysisHistory.created_at.desc()).all()

    # Fallback bounds: New user or single upload
    if not histories:
        return {
            "status": "insufficient_data",
            "message": "No historical analyses found. Complete your first upload to initialize comparison.",
            "comparison": None
        }
    
    if len(histories) == 1:
        return {
            "status": "single_analysis",
            "message": "Upload a second resume version to begin dynamic version comparison.",
            "comparison": {
                "active_name": histories[0].resume_name or f"Resume #{histories[0].id}",
                "active_ats": histories[0].ats_score or 0,
                "growth_delta": 0,
                "added_skills": [],
                "removed_skills": [],
                "improvements": ["First version recorded. NeuraHire is tracking your profile evolution."]
            }
        }

    # 2. Determine target records to compare
    if prev_id and curr_id:
        curr = next((h for h in histories if h.id == curr_id), None)
        prev = next((h for h in histories if h.id == prev_id), None)
    else:
        # Default: Two most recent uploads
        curr = histories[0]
        prev = histories[1]

    if not curr or not prev:
        return {
            "status": "insufficient_data",
            "message": "Selected resume versions could not be resolved in history database.",
            "comparison": None
        }

    # PHASE 1: Same version comparison check
    if curr.id == prev.id:
        return {
            "status": "identical_versions",
            "message": "Select two different resume versions to compare",
            "comparison": None
        }

    # Fetch corresponding metadata sidecars
    curr_intel = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == curr.id).first()
    prev_intel = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == prev.id).first()

    # Standardize values
    curr_ats = curr.ats_score or 0
    prev_ats = prev.ats_score or 0
    curr_semantic = (curr_intel.semantic_score if curr_intel else 0) or 0
    prev_semantic = (prev_intel.semantic_score if prev_intel else 0) or 0

    curr_semantic_val = normalize_score(curr_semantic)
    prev_semantic_val = normalize_score(prev_semantic)

    # Skills comparison
    curr_skills = set(curr_intel.insights.get("matched_skills", [])) if (curr_intel and curr_intel.insights) else set()
    prev_skills = set(prev_intel.insights.get("matched_skills", [])) if (prev_intel and prev_intel.insights) else set()

    added_skills = list(curr_skills - prev_skills)
    removed_skills = list(prev_skills - curr_skills)

    # Strengths and gaps comparison
    curr_gaps = set(curr_intel.insights.get("gaps", [])) if (curr_intel and curr_intel.insights) else set()
    prev_gaps = set(prev_intel.insights.get("gaps", [])) if (prev_intel and prev_intel.insights) else set()

    # PHASE 5: Gaps unresolved/empty if same skills or confidence is weak (e.g. semantic score < 50)
    confidence_weak = (curr_semantic_val < 50.0 or prev_semantic_val < 50.0)
    if curr_skills == prev_skills or confidence_weak:
        resolved_gaps = []
    else:
        resolved_gaps = list(prev_gaps - curr_gaps)

    # Role alignment
    curr_role = (curr_intel.insights.get("role_fit") if (curr_intel and curr_intel.insights) else "") or "General Role"
    prev_role = (prev_intel.insights.get("role_fit") if (prev_intel and prev_intel.insights) else "") or "General Role"

    # PHASE 4: Role transition logic: valid only if different and both above high threshold (65.0)
    role_transition_valid = False
    if curr_role != prev_role:
        if curr_semantic_val >= 65.0 and prev_semantic_val >= 65.0:
            role_transition_valid = True

    # PHASE 2: Audit Career Readiness Growth Calculations
    curr_readiness = (curr_semantic_val * 0.6) + (curr_ats * 0.4) if curr_semantic_val > 0 else curr_ats
    prev_readiness = (prev_semantic_val * 0.6) + (prev_ats * 0.4) if prev_semantic_val > 0 else prev_ats
    
    # Safe formula: growth = ((new - old) / max(old, 1)) * 100
    raw_growth = ((curr_readiness - prev_readiness) / max(prev_readiness, 1)) * 100
    # Clamp outputs between -100 and +100
    growth_delta = round(max(-100.0, min(100.0, raw_growth)))

    # Narrative improvements generator
    improvements = []
    
    # PHASE 3: Validate ATS Logic. If ATS is unchanged, skip growth narrative, improvements and role shifts.
    if curr_ats == prev_ats:
        improvements.append("No significant changes detected")
    else:
        if curr_ats > prev_ats:
            improvements.append(f"ATS compatibility score improved by +{round(curr_ats - prev_ats)}% due to stronger parsing structures.")
        else:
            improvements.append(f"ATS compatibility score decreased by {round(curr_ats - prev_ats)}% due to structural deviations.")
            
        if len(added_skills) > 0:
            improvements.append(f"Expanded technical stack versatility by adding: {', '.join(added_skills[:3])}.")
        if len(resolved_gaps) > 0:
            improvements.append(f"Successfully resolved key skill gaps, including: {', '.join(resolved_gaps[:2])}.")
        if role_transition_valid and curr_role != "Role fit under review" and prev_role != "Role fit under review":
            improvements.append(f"Optimized alignment from {prev_role} focus into high-demand {curr_role} segments.")
        
        if not improvements:
            improvements.append("Baseline compatibility remains solid and stable across both analyzed files.")

    return {
        "status": "success",
        "comparison": {
            "current_name": curr.resume_name or f"Resume #{curr.id}",
            "previous_name": prev.resume_name or f"Resume #{prev.id}",
            "current_ats": curr_ats,
            "previous_ats": prev_ats,
            "current_smart_match": curr_semantic_val,
            "previous_smart_match": prev_semantic_val,
            "growth_delta": growth_delta,
            "added_skills": added_skills,
            "removed_skills": removed_skills,
            "resolved_gaps": resolved_gaps,
            "current_role": curr_role if role_transition_valid else prev_role,
            "previous_role": prev_role,
            "role_transition_valid": role_transition_valid,
            "improvements": improvements
        }
    }
