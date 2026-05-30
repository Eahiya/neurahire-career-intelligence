# backend/app/routers/intelligence_routes.py
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.db.models import IntelligenceMetadata, AnalysisHistory
from app.auth import get_current_user

logger = logging.getLogger("neurahire.internal")

router = APIRouter(prefix="/internal/intelligence", tags=["Internal Intelligence"])

@router.get("/smart-match-preview/{analysis_id}")
async def get_smart_match_preview(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    INTERNAL ONLY: Preview the Smart Match intelligence for a specific analysis.
    This follows the Day 13 Explainability Rules.
    """
    # 1. Verification: Ensure user owns the analysis (or is admin)
    # For now, we just ensure it exists and belongs to the user
    analysis = db.query(AnalysisHistory).filter(AnalysisHistory.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    if analysis.user_id != current_user.id:
         raise HTTPException(status_code=403, detail="Not authorized to view this intelligence")

    # 2. Fetch Metadata
    metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == analysis_id).first()
    
    if not metadata:
        return {
            "status": "processing",
            "message": "Intelligence telemetry is still being generated or is unavailable for this record."
        }

    # 3. Apply Explainability Rules & Confidence Logic
    score = metadata.semantic_score
    insights = metadata.insights or {}
    
    # Simple confidence heuristic for beta
    confidence = "Low"
    if score is not None:
        if metadata.latency_ms < 2000:
            confidence = "High"
        else:
            confidence = "Medium"
            
    if metadata.failure_reason:
        confidence = "Low"

    return {
        "status": "success",
        "analysis_id": analysis_id,
        "smart_match_score": score,
        "confidence": confidence,
        "insights": {
            "strengths": insights.get("strengths", []),
            "missing_skills": insights.get("gaps", []),
            "role_fit": insights.get("role_fit", "Under Review"),
            "reasoning": insights.get("reasoning", "Deep conceptual alignment between resume and job description.")
        },
        "meta": {
            "latency_ms": metadata.latency_ms,
            "provider": metadata.embedding_provider,
            "failure_reason": metadata.failure_reason
        }
    }
