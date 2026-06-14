# backend/app/routers/auth_routes.py
import logging
from fastapi import APIRouter, HTTPException, Form, Depends, Request
from sqlalchemy.orm import Session
from app.database import User, get_db
from app.auth import hash_password, verify_password, create_access_token, create_refresh_token, verify_refresh_token, create_reset_token, verify_reset_token
from app.limiter_config import limiter
from app.services.logger_service import log_event

router = APIRouter()  # prefix added by api_router in api/index.py

@router.post("/register")
@limiter.limit("10/minute")
def register(
    request: Request,
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db),
):
    # Normalize email
    email_norm = (email or "").strip().lower()
    
    # Log registration start
    log_event("auth_event", f"Registration attempt for user email: {email_norm}", route="/register")

    existing = db.query(User).filter(User.email == email_norm).first()
    if existing:
        log_event("auth_event", f"Registration failed: Email already registered: {email_norm}", route="/register", failure_reason="Email already registered", level=logging.WARNING)
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hash_password(password)
    user = User(name=name.strip(), email=email_norm, password=hashed_pw)
    db.add(user)
    db.commit()
    db.refresh(user)

    # Return tokens so the client can immediately use the account
    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})
    
    log_event("auth_event", f"User registered successfully: {user.id}", route="/register", user_id=str(user.id))
    
    return {
        "message": "User registered successfully",
        "name": user.name,
        "email": user.email,
        "token": access_token,
        "refresh_token": refresh_token,
        "user_id": user.id,
        "profile_picture_url": user.profile_picture_url,
    }

@router.post("/login")
@limiter.limit("5/minute")
def login(
    request: Request,
    email: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db),
):
    email_norm = (email or "").strip().lower()
    
    # Log login start
    log_event("auth_event", f"Login attempt for user: {email_norm}", route="/login")

    user = db.query(User).filter(User.email == email_norm).first()
    if not user or not verify_password(password, user.password):
        log_event("auth_event", f"Login failed for user: {email_norm}", route="/login", failure_reason="Invalid credentials", level=logging.WARNING)
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})
    
    log_event("auth_event", f"Login successful for user: {user.id}", route="/login", user_id=str(user.id))
    
    return {
        "message": "Login successful",
        "name": user.name,
        "email": user.email,
        "token": access_token,
        "refresh_token": refresh_token,
        "user_id": user.id,
        "profile_picture_url": user.profile_picture_url,
    }

@router.post("/refresh")
def refresh_token(refresh_token: str = Form(...)):
    payload = verify_refresh_token(refresh_token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    
    user_id = payload.get("sub")
    new_access_token = create_access_token({"sub": user_id})
    # Optional: Rotate refresh token
    new_refresh_token = create_refresh_token({"sub": user_id})
    
    return {
        "token": new_access_token,
        "refresh_token": new_refresh_token
    }

@router.post("/forgot-password")
@limiter.limit("5/minute")
def forgot_password(
    request: Request,
    email: str = Form(...),
    db: Session = Depends(get_db),
):
    email_norm = (email or "").strip().lower()
    user = db.query(User).filter(User.email == email_norm).first()
    
    if user:
        token = create_reset_token({"sub": str(user.id)})
        reset_link = f"http://localhost:5173/reset-password?token={token}"
        # For development, print the link to the console
        print("\n" + "="*60)
        print(f"🔒 SECURE PASSWORD RESET LINK FOR {user.email}:")
        print(reset_link)
        print("="*60 + "\n")
        log_event("auth_event", f"Password reset requested for {email_norm}", route="/forgot-password")
        
    return {"message": "If the email is registered, a password reset link has been sent."}

@router.post("/reset-password")
@limiter.limit("5/minute")
def reset_password(
    request: Request,
    token: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db),
):
    payload = verify_reset_token(token)
    if not payload:
        raise HTTPException(status_code=400, detail="Invalid or expired password reset token.")
        
    user_id = payload.get("sub")
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=400, detail="User not found.")
        
    user.password = hash_password(password)
    db.commit()
    
    log_event("auth_event", f"Password reset successful for {user.email}", route="/reset-password")
    
    return {"message": "Password has been updated successfully."}
