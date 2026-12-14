# backend/app/routers/auth_routes.py
import logging
from fastapi import APIRouter, HTTPException, Form, Depends, Request
from sqlalchemy.orm import Session
from app.database import User, get_db
from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    create_reset_token,
    resolve_user_from_token,
    get_current_user,
)
from app.services.account_deletion import delete_account
from app.limiter_config import limiter
from app.services.logger_service import log_event
from app.services.email_service import send_password_reset, send_contact_message
from app.config import settings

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
    log_event("auth_event", "Registration attempt", route="/register")

    existing = db.query(User).filter(User.email == email_norm).first()
    if existing:
        log_event("auth_event", "Registration failed: email already registered", route="/register", failure_reason="Email already registered", level=logging.WARNING)
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hash_password(password)
    user = User(name=name.strip(), email=email_norm, password=hashed_pw)
    db.add(user)
    db.commit()
    db.refresh(user)

    # Return tokens so the client can immediately use the account
    access_token = create_access_token(user)
    refresh_token = create_refresh_token(user)
    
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
    log_event("auth_event", "Login attempt", route="/login")

    user = db.query(User).filter(User.email == email_norm).first()
    if not user or not verify_password(password, user.password):
        log_event("auth_event", "Login failed: invalid credentials", route="/login", failure_reason="Invalid credentials", level=logging.WARNING)
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token(user)
    refresh_token = create_refresh_token(user)
    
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
@limiter.limit("30/minute")
def refresh_token(
    request: Request,
    refresh_token: str = Form(...),
    db: Session = Depends(get_db),
):
    # Rejects expired tokens, wrong token types, deleted users, and tokens
    # issued before the user's last password change.
    user = resolve_user_from_token(refresh_token, db, token_type="refresh")
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

    new_access_token = create_access_token(user)
    new_refresh_token = create_refresh_token(user)  # rotate
    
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
        token = create_reset_token(user)
        reset_link = f"{settings.FRONTEND_URL}/reset-password?token={token}"
        sent = send_password_reset(user.email, reset_link)
        if not sent:
            logging.getLogger("neurahire").warning(
                f"Password-reset email could not be sent for user {user.id} "
                "(RESEND_API_KEY may not be configured)"
            )
        log_event("auth_event", f"Password reset requested for user {user.id}", route="/forgot-password", user_id=str(user.id))

    return {"message": "If the email is registered, a password reset link has been sent."}

@router.post("/reset-password")
@limiter.limit("5/minute")
def reset_password(
    request: Request,
    token: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db),
):
    # The reset token is bound to the current password hash, so it stops
    # working as soon as the password changes: each link is single-use.
    user = resolve_user_from_token(token, db, token_type="reset")
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired password reset token.")
        
    user.password = hash_password(password)
    db.commit()
    
    log_event("auth_event", f"Password reset successful for user {user.id}", route="/reset-password", user_id=str(user.id))
    
    return {"message": "Password has been updated successfully."}


@router.post("/account/delete")
@limiter.limit("5/minute")
def delete_my_account(
    request: Request,
    password: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete the signed-in user's account and all data stored for them.

    The password is asked again so a stolen or forgotten-open session can't
    wipe the account. Tokens stop working at once because the user is gone.
    """
    if not verify_password(password, current_user.password):
        raise HTTPException(status_code=403, detail="Password is incorrect.")

    user_id = current_user.id
    counts = delete_account(db, user_id)
    log_event(
        "auth_event",
        f"Account deleted for user {user_id}",
        route="/account/delete",
        user_id=str(user_id),
        tables=sorted(counts),
    )
    return {"message": "Your account and its data have been deleted."}


@router.post("/contact")
@limiter.limit("3/minute")
def contact_form(
    request: Request,
    name: str = Form(...),
    email: str = Form(...),
    message: str = Form(...),
):
    sent = send_contact_message(name.strip(), email.strip(), message.strip())
    if not sent:
        raise HTTPException(status_code=503, detail="Could not send your message right now. Please try again later.")
    return {"message": "Your message has been sent. We'll get back to you soon."}
