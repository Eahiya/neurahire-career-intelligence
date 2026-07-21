# backend/app/auth.py
import os
from datetime import datetime, timedelta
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
    try:
        print(f"[DEBUG] verify_password called")
        print(f"[DEBUG] plain_password: '{plain_password}'")
        print(f"[DEBUG] hashed_password: '{hashed_password}'")
        match = bcrypt.checkpw(
            plain_password.encode('utf-8'), 
            hashed_password.encode('utf-8')
        )
        print(f"[DEBUG] Match result: {match}")
        return match
    except Exception as e:
        print(f"[DEBUG] verify_password Exception: {e}")
        return False

# -------------------------
# JWT Helpers
# -------------------------
def create_access_token(data: Dict[str, Any], expires_minutes: Optional[int] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=(expires_minutes or ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire, "type": "access"})
    token = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return token

def create_refresh_token(data: Dict[str, Any]) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    token = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return token

def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        # Optional: check if token is of type 'access'
        if payload.get("type") == "refresh":
            return None
        return payload
    except JWTError:
        return None

def verify_refresh_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "refresh":
            return None
        return payload
    except JWTError:
        return None

def create_reset_token(data: Dict[str, Any]) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=15) # 15 minutes validity
    to_encode.update({"exp": expire, "type": "reset"})
    token = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return token

def verify_reset_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "reset":
            return None
        return payload
    except JWTError:
        return None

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
    Raises 401 if missing/invalid; 404 if user not found.
    """
    auth_logger.info("==================================================")
    auth_logger.info("EXTREME DEBUG LOGGING: AUTH MIDDLEWARE ACTIVATED")
    auth_logger.info(f"Authorization header exists: {bool(authorization)}")
    
    if not authorization or not authorization.lower().startswith("bearer "):
        auth_logger.warning("AUTH FAILED: Missing or malformed Authorization header.")
        auth_logger.warning(f"Header received: {authorization[:20]}..." if authorization else "Header received: None")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = authorization.split(" ", 1)[1].strip()
    auth_logger.info(f"Token extracted. Prefix: {token[:10]}... Length: {len(token)}")
    
    payload = decode_access_token(token)
    if not payload:
        auth_logger.warning("AUTH FAILED: Invalid or expired token (decode_access_token returned None).")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("sub")
    if not user_id:
        auth_logger.warning("AUTH FAILED: Invalid token payload (missing 'sub').")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
            headers={"WWW-Authenticate": "Bearer"},
        )

    auth_logger.info(f"Token decoded successfully for user_id: {user_id}")
    
    try:
        user = db.query(User).filter(User.id == int(user_id)).first()
    except Exception as e:
        auth_logger.error(f"AUTH ERROR: DB query failed: {e}")
        user = None

    if not user:
        auth_logger.warning(f"AUTH FAILED: User {user_id} not found in database.")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    auth_logger.info(f"AUTH SUCCESS: Authenticated as {user.email}")
    auth_logger.info("==================================================")
    return user
