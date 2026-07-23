# backend/app/services/opportunity_tracker_service.py
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.db.models import OpportunityTracker

VALID_STATUSES = {"Saved", "Applied", "Interview", "Rejected", "Offer", "Archived"}

def save_opportunity(
    user_id: int,
    opportunity_id: str,
    title: str,
    company: str,
    match_score: int,
    opp_type: str,
    difficulty: str,
    missing_skills: list,
    reason: str,
    notes: str,
    db: Session,
    job_url: str = None,
    job_description: str = None
) -> OpportunityTracker:
    """
    Saves an opportunity to tracker. Rejects duplicate saves.
    """
    existing = db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id,
        OpportunityTracker.title == title,
        OpportunityTracker.company == company
    ).first()
    
    if existing:
        return existing

    now_str = datetime.now(timezone.utc).isoformat()
    initial_history = [{
        "status": "Saved",
        "changed_at": now_str,
        "notes": notes or "Opportunity saved to tracker"
    }]

    tracker = OpportunityTracker(
        user_id=user_id,
        opportunity_id=opportunity_id,
        status="Saved",
        saved_at=datetime.now(timezone.utc),
        notes=notes,
        title=title,
        company=company,
        match_score=match_score,
        type=opp_type,
        difficulty=difficulty,
        missing_skills=missing_skills,
        reason=reason,
        job_url=job_url,
        job_description=job_description,
        status_history=initial_history
    )
    
    db.add(tracker)
    db.commit()
    db.refresh(tracker)
    return tracker

def change_status(
    user_id: int,
    opportunity_id: str,
    new_status: str,
    notes: str,
    db: Session
) -> OpportunityTracker:
    """
    Updates status of a tracked opportunity and logs in historical timeline.
    """
    if new_status not in VALID_STATUSES:
        raise ValueError(f"Invalid status: {new_status}. Allowed values: {VALID_STATUSES}")

    tracker = db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id,
        OpportunityTracker.opportunity_id == opportunity_id
    ).first()

    if not tracker:
        raise ValueError("Tracked opportunity not found.")

    tracker.status = new_status
    if notes is not None:
        tracker.notes = notes

    # Hydrate history
    history = list(tracker.status_history or [])
    history.append({
        "status": new_status,
        "changed_at": datetime.now(timezone.utc).isoformat(),
        "notes": notes or f"Status updated to {new_status}"
    })
    tracker.status_history = history

    db.commit()
    db.refresh(tracker)
    return tracker

def update_notes(
    user_id: int,
    opportunity_id: str,
    notes: str,
    db: Session
) -> OpportunityTracker:
    """
    Updates the general working notes of a tracked opportunity.
    """
    tracker = db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id,
        OpportunityTracker.opportunity_id == opportunity_id
    ).first()

    if not tracker:
        raise ValueError("Tracked opportunity not found.")

    tracker.notes = notes
    db.commit()
    db.refresh(tracker)
    return tracker

def get_tracked_opportunities(user_id: int, db: Session) -> list:
    """
    Fetches all tracked opportunities for a user.
    """
    return db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id
    ).order_by(OpportunityTracker.saved_at.desc()).all()

def get_opportunity_history(user_id: int, opportunity_id: str, db: Session) -> list:
    """
    Gets the complete state-transition timeline of a tracked opportunity.
    """
    tracker = db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id,
        OpportunityTracker.opportunity_id == opportunity_id
    ).first()

    if not tracker:
        return []
    return tracker.status_history or []
