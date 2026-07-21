# backend/app/services/user_resume_service.py
# ==========================================================
# Latest-resume storage per user.
# Populated on each authenticated analysis; consumed by
# per-role auto-tailoring and (optionally) cover letters.
# ==========================================================
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.db.models import UserResume


def save_user_resume(user_id: int, resume_text: str, resume_name: str, db: Session) -> UserResume:
    """
    Upsert the user's latest resume text. Best-effort: callers should
    wrap in try/except so a storage failure never breaks the analyze flow.
    """
    if not resume_text or not resume_text.strip():
        return None

    record = db.query(UserResume).filter(UserResume.user_id == user_id).first()
    if record:
        record.resume_text = resume_text
        record.resume_name = resume_name
        record.updated_at = datetime.now(timezone.utc)
    else:
        record = UserResume(
            user_id=user_id,
            resume_text=resume_text,
            resume_name=resume_name,
        )
        db.add(record)

    db.commit()
    db.refresh(record)
    return record


def get_user_resume(user_id: int, db: Session) -> UserResume:
    """Return the stored resume record for a user, or None."""
    return db.query(UserResume).filter(UserResume.user_id == user_id).first()
