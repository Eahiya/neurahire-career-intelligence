# backend/app/auth.py
import os
import hmac
import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

from jose import jwt, JWTError


from fastapi import Depends, HTTPException, Header, status
from sqlalchemy.orm import Session

# Import app DB helpers/models without circular import issues
from app.database import get_db, User

from app.config import settings

# -------------------------
# Environment / config
# -------------------------
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES

import bcrypt

# -------------------------
# Password Context (Replaced passlib due to bcrypt 4.0+ issues in Python 3.13)
# -------------------------
def hash_password(password: str) -> str:
    # Generates a bcrypt hash and decodes to a string for DB storage
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    # SECURITY: never log passwords or hashes here — credentials must not
    # appear in application logs.
    try:
        return bcrypt.checkpw(
            plain_password.encode('utf-8'),
            hashed_password.encode('utf-8')
        )
    except Exception:
        return False

# -------------------------
# JWT Helpers
# -------------------------
# Every token carries a "pwv" (password version) claim: a short fingerprint
# of the user's current password hash. Changing the password changes the
# fingerprint, which (a) makes a password-reset link single-use and
# (b) revokes every access/refresh token issued before the change.

def password_fingerprint(hashed_password: str) -> str:
    return hashlib.sha256((hashed_password or "").encode("utf-8")).hexdigest()[:16]


def _encode(user, token_type: str, expires_delta: timedelta, extra: Optional[Dict[str, Any]] = None) -> str:
    to_encode: Dict[str, Any] = dict(extra or {})
    to_encode.update({
        "sub": str(user.id),
        "pwv": password_fingerprint(user.password),
        "type": token_type,
        "exp": datetime.now(timezone.utc) + expires_delta,
    })
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def create_access_token(user, expires_minutes: Optional[int] = None) -> str:
    return _encode(user, "access", timedelta(minutes=(expires_minutes or ACCESS_TOKEN_EXPIRE_MINUTES)))


def create_refresh_token(user) -> str:
    return _encode(user, "refresh", timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS))


def create_reset_token(user) -> str:
    return _encode(user, "reset", timedelta(minutes=15))


def _decode(token: str, expected_type: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None
    if payload.get("type") != expected_type or not payload.get("sub"):
        return None
    return payload


def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    """Signature/expiry/type check only. Use resolve_user_from_token() to
    also verify the token has not been revoked by a password change."""
    return _decode(token, "access")


def verify_refresh_token(token: str) -> Optional[Dict[str, Any]]:
    return _decode(token, "refresh")


def verify_reset_token(token: str) -> Optional[Dict[str, Any]]:
    return _decode(token, "reset")


def _user_for_payload(payload: Optional[Dict[str, Any]], db: Session):
    """Load the user a verified payload refers to, enforcing the pwv claim."""
    if not payload:
        return None
    try:
        user = db.query(User).filter(User.id == int(payload["sub"])).first()
    except (ValueError, TypeError):
        return None
    if not user:
        return None
    if not hmac.compare_digest(str(payload.get("pwv", "")), password_fingerprint(user.password)):
        return None
    return user


def resolve_user_from_token(token: str, db: Session, token_type: str = "access"):
    """Return the User for a valid, unrevoked token of the given type, else None."""
    if not token:
        return None
    return _user_for_payload(_decode(token, token_type), db)


def get_optional_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    """Like get_current_user, but returns None for anonymous callers."""
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    return resolve_user_from_token(authorization.split(" ", 1)[1].strip(), db)

# -------------------------
# FastAPI dependency: unified get_current_user
# -------------------------
import logging
auth_logger = logging.getLogger("neurahire.auth")

def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    """
    Extracts and validates the user from the Authorization header.
    Accepts header:
        Authorization: Bearer <token>
    Raises 401 if missing, invalid, expired, revoked, or the user no longer exists.
    """
    if not authorization or not authorization.lower().startswith("bearer "):
        auth_logger.warning("AUTH FAILED: Missing or malformed Authorization header.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = authorization.split(" ", 1)[1].strip()
    
    try:
        user = resolve_user_from_token(token, db)
    except Exception as e:
        auth_logger.error(f"AUTH ERROR: user lookup failed: {e}")
        user = None

    if not user:
        auth_logger.warning("AUTH FAILED: invalid, expired or revoked token.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    auth_logger.debug(f"Authenticated user_id={user.id}")
    return user
