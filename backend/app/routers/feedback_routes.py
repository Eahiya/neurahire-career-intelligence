# backend/app/routers/feedback_routes.py
import os
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Dict
from pydantic import BaseModel, Field
from datetime import datetime

from app.database import get_db, User
from app.db.models import BetaFeedback
from app.auth import get_current_user
from app.services.feedback_service import submit_beta_feedback

router = APIRouter(prefix="/feedback", tags=["Feedback"])

class FeedbackSubmitRequest(BaseModel):
    category: str = Field(..., description="Category of feedback: e.g. bug, feature_request, usability, other")
    message: str = Field(..., description="Description of feedback, suggestion or bug report")
    severity: Optional[str] = Field("low", description="Severity level: low, medium, high, critical")
    page: Optional[str] = Field(None, description="The frontend page where user encountered the friction/bug")
    bug_metadata: Optional[Dict] = Field(None, description="Automatically captured route, browser info, etc.")


# Admin validation dependency
def get_current_admin(current_user: User = Depends(get_current_user)):
    """Admin authorization check based on configured beta admin emails."""
    admin_env = os.getenv("BETA_ADMIN_EMAILS", "admin@neurahire.com,eahiya@neurahire.com")
    admin_emails = {email.strip().lower() for email in admin_env.split(",") if email.strip()}
    
    if current_user.email.lower() not in admin_emails:
        raise HTTPException(
            status_code=403,
            detail="Access denied: Admin privileges required for beta feedback audit"
        )
    return current_user


@router.post("", response_model=Dict)
def post_user_feedback(
    payload: FeedbackSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submits user feedback or bug reports during the closed beta.
    Recursive sanitization and PII scrubbing is applied automatically.
    """
    feedback = submit_beta_feedback(
        db=db,
        user_id=current_user.id,
        category=payload.category,
        message=payload.message,
        severity=payload.severity,
        page=payload.page,
        bug_metadata=payload.bug_metadata
    )
    return {
        "status": "success",
        "message": "Feedback submitted successfully. Thank you for helping build NeuraHire!",
        "feedback_id": feedback.id
    }


@router.get("/internal", response_model=List[Dict])
def get_internal_feedback_list(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """
    Admin-only endpoint to audit and retrieve all beta user feedback and bug submissions.
    """
    records = (
        db.query(BetaFeedback)
        .order_by(BetaFeedback.created_at.desc())
        .limit(limit)
        .offset(offset)
        .all()
    )

    return [
        {
            "id": r.id,
            "user_id": r.user_id,
            "category": r.category,
            "message": r.message,
            "severity": r.severity,
            "page": r.page,
            "resolved": r.resolved,
            "bug_metadata": r.bug_metadata,
            "created_at": r.created_at.isoformat() if r.created_at else None
        }
        for r in records
    ]


@router.patch("/internal/{feedback_id}/resolve", response_model=Dict)
def resolve_beta_feedback(
    feedback_id: int,
    resolved: bool = True,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """
    Admin-only endpoint to mark feedback items or bugs as resolved.
    """
    record = db.query(BetaFeedback).filter(BetaFeedback.id == feedback_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Feedback record not found")
        
    record.resolved = resolved
    db.commit()
    
    return {
        "status": "success",
        "message": f"Feedback {feedback_id} status updated to {'resolved' if resolved else 'open'}"
    }
