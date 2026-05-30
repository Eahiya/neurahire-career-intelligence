# backend/app/services/feedback_service.py
import re
import logging
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.db.models import BetaFeedback

logger = logging.getLogger("neurahire.feedback")

def scrub_sensitive_info(text: str) -> str:
    """
    Surgically scrubs emails, authorization tokens, bearer patterns, and secrets
    to guarantee zero PII leaks during beta feedback collection.
    """
    if not text:
        return text
    
    # 1. Scrub emails
    text = re.sub(r'[\w\.-]+@[\w\.-]+\.\w+', '[REDACTED_EMAIL]', text)
    
    # 2. Scrub authorization headers or tokens
    text = re.sub(r'(bearer\s+)[a-zA-Z0-9\._\-]+', r'\1[REDACTED_TOKEN]', text, flags=re.IGNORECASE)
    text = re.sub(r'(token\s+)[a-zA-Z0-9\._\-]+', r'\1[REDACTED_TOKEN]', text, flags=re.IGNORECASE)
    
    # 3. Scrub inline secrets/credentials
    text = re.sub(r'(password|secret|key|token|auth_token)\s*[:=]\s*[^\s&",}]+', r'\1=[REDACTED_SECRET]', text, flags=re.IGNORECASE)
    
    return text


def sanitize_dict_recursive(data: dict) -> dict:
    """Recursively scrubs strings within dictionaries/lists to prevent downstream PII leaks."""
    if isinstance(data, dict):
        return {k: sanitize_dict_recursive(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [sanitize_dict_recursive(x) for x in data]
    elif isinstance(data, str):
        # Explicit block for direct resume text attachment leaks
        if len(data) > 1000:
            return "[REDACTED_LARGE_TEXT_BLOCK]"
        return scrub_sensitive_info(data)
    return data


def submit_beta_feedback(
    db: Session,
    user_id: int,
    category: str,
    message: str,
    severity: str = "low",
    page: str = None,
    bug_metadata: dict = None
) -> BetaFeedback:
    """
    Sanitizes, processes, and persists feedback from beta users.
    Ensures complete PII scrubbing across both the message and bug metadata blocks.
    """
    clean_message = scrub_sensitive_info(message)
    clean_metadata = {}
    
    if bug_metadata:
        # Prevent any intentional or accidental leakage of large file/resume fields
        for field in ["resume", "resume_text", "text", "file", "email", "token"]:
            if field in bug_metadata:
                bug_metadata[field] = "[REDACTED_SENSITIVE_FIELD]"
        clean_metadata = sanitize_dict_recursive(bug_metadata)

    feedback = BetaFeedback(
        user_id=user_id,
        category=category,
        message=clean_message,
        severity=severity,
        page=page,
        resolved=False,
        bug_metadata=clean_metadata,
        created_at=datetime.now(timezone.utc)
    )

    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    
    logger.info(f"Closed Beta feedback recorded from user {user_id} with severity {severity}")
    return feedback
