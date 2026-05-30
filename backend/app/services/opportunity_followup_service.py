# backend/app/services/opportunity_followup_service.py
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.db.models import OpportunityTracker

def parse_iso_or_datetime(val) -> datetime:
    """Helper to parse status history changed_at timestamp into standard UTC datetime."""
    if not val:
        return datetime.now(timezone.utc)
    if isinstance(val, datetime):
        if val.tzinfo is None:
            return val.replace(tzinfo=timezone.utc)
        return val
    try:
        # standard ISO parsing
        return datetime.fromisoformat(val.replace("Z", "+00:00"))
    except ValueError:
        return datetime.now(timezone.utc)

def generate_pipeline_followups(user_id: int, db: Session) -> dict:
    """
    Evaluates saved and active job application records to discover stalled phases,
    assigning HSL priority urgencies and actionable next steps.
    """
    tracked = db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id
    ).all()

    followups = []
    now = datetime.now(timezone.utc)

    for item in tracked:
        # Determine the latest update time based on status history or creation date
        latest_time = item.saved_at
        if item.status_history and len(item.status_history) > 0:
            # Last item represents current state transition
            last_hist = item.status_history[-1]
            latest_time = parse_iso_or_datetime(last_hist.get("changed_at"))
        
        # Ensure latest_time has tzinfo
        if latest_time.tzinfo is None:
            latest_time = latest_time.replace(tzinfo=timezone.utc)

        days_elapsed = (now - latest_time).days
        if days_elapsed < 0:
            days_elapsed = 0

        urgency = "low"
        insight = ""
        action = "Send follow-up"

        status = item.status
        missing_skills = item.missing_skills or []

        # Urgent threshold logic
        if status == "Saved":
            if days_elapsed >= 7:
                urgency = "high"
                insight = f"Saved opportunity not acted upon for {days_elapsed} days."
                action = "Improve skills first" if missing_skills else "Apply now"
            elif days_elapsed >= 3:
                urgency = "medium"
                insight = f"Saved opportunity sitting idle for {days_elapsed} days."
                action = "Apply now"
            else:
                urgency = "low"
                insight = f"Saved opportunity sitting idle for {days_elapsed} days."
                action = "Apply now"

        elif status == "Applied":
            if days_elapsed >= 14:
                urgency = "high"
                insight = f"Applied {days_elapsed} days ago with no update from recruiter."
                action = "Send follow-up"
            elif days_elapsed >= 7:
                urgency = "medium"
                insight = f"Applied {days_elapsed} days ago with no update."
                action = "Send follow-up"
            else:
                urgency = "low"
                insight = f"Applied {days_elapsed} days ago with no update."
                action = "Send follow-up"

        elif status == "Interview":
            if days_elapsed >= 10:
                urgency = "high"
                insight = f"Interview stage inactive for {days_elapsed} days."
                action = "Send follow-up"
            elif days_elapsed >= 5:
                urgency = "medium"
                insight = f"Interview stage inactive for {days_elapsed} days."
                action = "Send follow-up"
            else:
                urgency = "low"
                insight = f"Interview stage active."
                action = "Send follow-up"

        elif status == "Offer":
            if days_elapsed >= 5:
                urgency = "high"
                insight = f"Offer received {days_elapsed} days ago without final decision."
                action = "Send follow-up"
            else:
                urgency = "low"
                insight = f"Offer decision pending."
                action = "Send follow-up"

        elif status in ("Rejected", "Archived"):
            if days_elapsed >= 30:
                urgency = "medium"
                insight = f"Resolved {days_elapsed} days ago."
                action = "Archive"
            else:
                urgency = "low"
                insight = f"Resolved recently."
                action = "Archive"

        followups.append({
            "opportunity_id": item.opportunity_id,
            "title": item.title,
            "company": item.company,
            "status": item.status,
            "days_elapsed": days_elapsed,
            "urgency": urgency,
            "insight": insight,
            "action": action,
            "missing_skills": missing_skills
        })

    # Sort followups: high urgency first, then medium, then low
    urgency_order = {"high": 0, "medium": 1, "low": 2}
    followups.sort(key=lambda x: (urgency_order.get(x["urgency"], 3), -x["days_elapsed"]))

    return {
        "status": "success",
        "followups": followups
    }
