# backend/app/routers/pipeline_routes.py
# ==========================================================
# Application Pipeline (Kanban) + per-role auto-tailoring.
# Reuses the existing OpportunityTracker table/service and adds
# manual cards, job-description storage, and a tailor action.
# ==========================================================
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from app.limiter_config import limiter
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db, User
from app.auth import get_current_user
from app.db.models import OpportunityTracker
from app.services import opportunity_tracker_service as tracker_svc
from app.services.user_resume_service import get_user_resume
from app.services.tailor_service import tailor_application

router = APIRouter(prefix="/pipeline", tags=["Application Pipeline"])

COLUMNS = ["Saved", "Applied", "Interview", "Offer", "Rejected"]


class PipelineCardCreate(BaseModel):
    title: str
    company: str
    job_url: Optional[str] = None
    job_description: Optional[str] = None
    notes: Optional[str] = None
    status: str = "Saved"
    match_score: Optional[int] = None


class PipelineCardUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    job_url: Optional[str] = None
    job_description: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    match_score: Optional[int] = None


def _serialize(t: OpportunityTracker) -> dict:
    return {
        "id": t.id,
        "opportunity_id": t.opportunity_id,
        "title": t.title,
        "company": t.company,
        "status": t.status,
        "match_score": t.match_score,
        "type": t.type,
        "difficulty": t.difficulty,
        "missing_skills": t.missing_skills or [],
        "reason": t.reason,
        "notes": t.notes,
        "job_url": t.job_url,
        "job_description": t.job_description,
        "tailored": t.tailored,
        "status_history": t.status_history or [],
        "saved_at": t.saved_at.isoformat() if t.saved_at else None,
    }


def _get_card(user_id: int, opportunity_id: str, db: Session) -> OpportunityTracker:
    card = db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id,
        OpportunityTracker.opportunity_id == opportunity_id,
    ).first()
    if not card:
        raise HTTPException(status_code=404, detail="Pipeline card not found.")
    return card


@router.get("/board")
def get_board(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    cards = tracker_svc.get_tracked_opportunities(current_user.id, db)
    return {
        "status": "success",
        "columns": COLUMNS,
        "cards": [_serialize(c) for c in cards],
    }


@router.get("/resume-status")
def resume_status(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = get_user_resume(current_user.id, db)
    return {
        "status": "success",
        "has_resume": bool(resume),
        "resume_name": resume.resume_name if resume else None,
        "updated_at": resume.updated_at.isoformat() if resume and resume.updated_at else None,
    }


@router.post("/card")
def create_card(payload: PipelineCardCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    status = payload.status if payload.status in tracker_svc.VALID_STATUSES else "Saved"
    opportunity_id = f"pipe_{uuid.uuid4().hex[:12]}"
    now_str = datetime.now(timezone.utc).isoformat()

    card = OpportunityTracker(
        user_id=current_user.id,
        opportunity_id=opportunity_id,
        status=status,
        saved_at=datetime.now(timezone.utc),
        notes=payload.notes,
        title=payload.title,
        company=payload.company,
        match_score=payload.match_score,
        type="Manual",
        job_url=payload.job_url,
        job_description=payload.job_description,
        status_history=[{"status": status, "changed_at": now_str, "notes": "Card created"}],
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    return {"status": "success", "card": _serialize(card)}


@router.patch("/card/{opportunity_id}")
def update_card(opportunity_id: str, payload: PipelineCardUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    card = _get_card(current_user.id, opportunity_id, db)

    # Status change goes through the service so the timeline stays accurate
    if payload.status is not None and payload.status != card.status:
        if payload.status not in tracker_svc.VALID_STATUSES:
            raise HTTPException(status_code=400, detail=f"Invalid status: {payload.status}")
        tracker_svc.change_status(current_user.id, opportunity_id, payload.status, payload.notes, db)
        card = _get_card(current_user.id, opportunity_id, db)

    for field in ("title", "company", "job_url", "job_description", "match_score"):
        val = getattr(payload, field)
        if val is not None:
            setattr(card, field, val)
    if payload.notes is not None and payload.status is None:
        card.notes = payload.notes

    db.commit()
    db.refresh(card)
    return {"status": "success", "card": _serialize(card)}


@router.delete("/card/{opportunity_id}")
def delete_card(opportunity_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    card = _get_card(current_user.id, opportunity_id, db)
    db.delete(card)
    db.commit()
    return {"status": "success", "deleted": opportunity_id}


@router.post("/card/{opportunity_id}/tailor")
@limiter.limit("10/minute")
async def tailor_card(request: Request, opportunity_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    card = _get_card(current_user.id, opportunity_id, db)

    resume = get_user_resume(current_user.id, db)
    if not resume or not resume.resume_text:
        raise HTTPException(status_code=400, detail="NO_RESUME")

    if not card.job_description or not card.job_description.strip():
        raise HTTPException(status_code=400, detail="NO_JOB_DESCRIPTION")

    result = await tailor_application(
        resume_text=resume.resume_text,
        job_description=card.job_description,
        role=card.title or "",
        company=card.company or "",
    )
    result["generated_at"] = datetime.now(timezone.utc).isoformat()

    card.tailored = result
    db.commit()
    db.refresh(card)
    return {"status": "success", "tailored": result}
