# =========================================
# backend/app/utils/auth_helpers.py
# Shared Auth Helper Functions
# =========================================

from fastapi import Header, Depends
from sqlalchemy.orm import Session
from app.database import SessionLocal, User
from app.auth import resolve_user_from_token

def get_db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_user_from_auth_header(
    authorization: str = Header(None),
    db: Session = Depends(get_db_session)
):
    """Extract user from Bearer token in Authorization header."""
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    return resolve_user_from_token(token, db)
