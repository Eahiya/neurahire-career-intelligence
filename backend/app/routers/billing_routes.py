# backend/app/routers/billing_routes.py
# ============================================================
# NeuraHire Track 4 - Billing API Routes
# 10 endpoints for subscription management, Stripe checkout,
# credit queries, usage history, and webhook processing.
# ============================================================

import os
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db, User
from app.auth import get_current_user
from app.services.billing_service import (
    create_checkout_session,
    create_billing_portal_session,
    get_subscription_info,
    handle_webhook_event,
    downgrade_to_free,
    BILLING_ENABLED,
)
from app.billing_plans import get_plans_safe, get_plan, TIER_ORDER

logger = logging.getLogger("neurahire.billing")

router = APIRouter(prefix="/billing", tags=["billing"])

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


# ----------------------------------------------------------
# REQUEST / RESPONSE SCHEMAS
# ----------------------------------------------------------

class CheckoutRequest(BaseModel):
    plan: str = Field(..., pattern="^(pro|premium)$")
    interval: str = Field("monthly", pattern="^(monthly|yearly)$")


class CancelRequest(BaseModel):
    reason: Optional[str] = None


# ----------------------------------------------------------
# GET /billing/plans  (public — no auth required)
# ----------------------------------------------------------

@router.get("/plans")
def get_plans():
    """Returns all plan configurations safe for public display. No secrets exposed."""
    return {
        "status": "success",
        "plans": get_plans_safe(),
        "billing_enabled": BILLING_ENABLED,
    }


# ----------------------------------------------------------
# GET /billing/subscription
# ----------------------------------------------------------

@router.get("/subscription")
def get_subscription(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns the current user's subscription plan, credits, and limits."""
    return {
        "status": "success",
        "subscription": get_subscription_info(user),
    }


# ----------------------------------------------------------
# GET /billing/credits
# ----------------------------------------------------------

@router.get("/credits")
def get_credits(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns current credit balance and plan allocation."""
    plan_config = get_plan(user.subscription_tier)
    monthly = plan_config["monthly_credits"]
    is_unlimited = monthly == -1

    return {
        "status": "success",
        "credits": {
            "remaining": user.ai_credits,
            "max": user.plan_monthly_credits,
            "is_unlimited": is_unlimited,
            "plan": user.subscription_tier,
            "reset_at": user.credits_reset_at.isoformat() if user.credits_reset_at else None,
        }
    }


# ----------------------------------------------------------
# GET /billing/usage  (paginated)
# ----------------------------------------------------------

@router.get("/usage")
def get_usage_history(
    page: int = 1,
    limit: int = 20,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns paginated AI usage history for the current user."""
    from app.db.models import UsageLog

    offset = (page - 1) * limit
    logs = (
        db.query(UsageLog)
        .filter(UsageLog.user_id == user.id)
        .order_by(UsageLog.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    total = db.query(UsageLog).filter(UsageLog.user_id == user.id).count()

    return {
        "status": "success",
        "page": page,
        "total": total,
        "pages": (total + limit - 1) // limit,
        "usage": [
            {
                "feature": log.feature,
                "credits_cost": log.credits_cost,
                "credits_before": log.credits_before,
                "credits_after": log.credits_after,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in logs
        ]
    }


# ----------------------------------------------------------
# POST /billing/checkout
# ----------------------------------------------------------

@router.post("/checkout")
async def create_checkout(
    body: CheckoutRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Creates a Stripe Checkout session and returns the redirect URL."""
    if not BILLING_ENABLED:
        raise HTTPException(
            status_code=503,
            detail="Billing is currently disabled. Contact support."
        )

    # Don't allow downgrade via checkout
    current_idx = TIER_ORDER.index(user.subscription_tier) if user.subscription_tier in TIER_ORDER else 0
    target_idx = TIER_ORDER.index(body.plan) if body.plan in TIER_ORDER else 1
    if target_idx <= current_idx:
        raise HTTPException(
            status_code=400,
            detail=f"You are already on the {user.subscription_tier} plan or higher."
        )

    success_url = f"{FRONTEND_URL}/billing"
    cancel_url = f"{FRONTEND_URL}/pricing"

    session_url = await create_checkout_session(
        user=user,
        plan=body.plan,
        interval=body.interval,
        db=db,
        success_url=success_url,
        cancel_url=cancel_url,
    )

    if not session_url:
        raise HTTPException(
            status_code=503,
            detail="Payment system unavailable. Please contact support or try again later."
        )

    return {
        "status": "success",
        "checkout_url": session_url,
    }


# ----------------------------------------------------------
# POST /billing/portal
# ----------------------------------------------------------

@router.post("/portal")
async def billing_portal(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Creates a Stripe Customer Portal session for subscription self-management."""
    if not BILLING_ENABLED:
        raise HTTPException(status_code=503, detail="Billing is currently disabled.")

    return_url = f"{FRONTEND_URL}/billing"
    portal_url = await create_billing_portal_session(user, db, return_url)

    if not portal_url:
        raise HTTPException(
            status_code=503,
            detail="Billing portal unavailable. Please try again later."
        )

    return {"status": "success", "portal_url": portal_url}


# ----------------------------------------------------------
# POST /billing/cancel
# ----------------------------------------------------------

@router.post("/cancel")
async def cancel_subscription(
    body: CancelRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Cancels the user's subscription at period end via Stripe,
    or immediately downgrades if no active Stripe subscription.
    """
    if user.subscription_tier == "free" or not user.subscription_id:
        raise HTTPException(
            status_code=400,
            detail="No active subscription to cancel."
        )

    try:
        from app.services.billing_service import _get_stripe
        stripe = _get_stripe()
        if stripe and user.subscription_id:
            # Cancel at period end (not immediately)
            stripe.Subscription.modify(
                user.subscription_id,
                cancel_at_period_end=True,
            )
            user.subscription_status = "canceled"
            db.add(user)
            db.commit()
            logger.info(f"Subscription {user.subscription_id} set to cancel at period end for user {user.id}")
        else:
            downgrade_to_free(user, db)
    except Exception as e:
        logger.error(f"Cancellation failed for user {user.id}: {e}")
        raise HTTPException(status_code=500, detail="Cancellation failed. Please try via billing portal.")

    return {
        "status": "success",
        "message": "Your subscription will be canceled at the end of the current billing period.",
        "subscription_status": user.subscription_status,
    }


# ----------------------------------------------------------
# POST /billing/reactivate
# ----------------------------------------------------------

@router.post("/reactivate")
async def reactivate_subscription(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Reactivates a subscription that was set to cancel at period end."""
    if not user.subscription_id:
        raise HTTPException(status_code=400, detail="No subscription to reactivate.")

    try:
        from app.services.billing_service import _get_stripe
        stripe = _get_stripe()
        if stripe:
            stripe.Subscription.modify(
                user.subscription_id,
                cancel_at_period_end=False,
            )
            user.subscription_status = "active"
            db.add(user)
            db.commit()
    except Exception as e:
        logger.error(f"Reactivation failed for user {user.id}: {e}")
        raise HTTPException(status_code=500, detail="Reactivation failed.")

    return {"status": "success", "message": "Subscription reactivated successfully."}


# ----------------------------------------------------------
# POST /billing/webhook  (NO auth — Stripe calls this directly)
# ----------------------------------------------------------

@router.post("/webhook", include_in_schema=False)
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """
    Stripe webhook receiver. Signature is verified via STRIPE_WEBHOOK_SECRET.
    This endpoint is called by Stripe, not by the frontend.
    """
    raw_body = await request.body()
    sig_header = request.headers.get("stripe-signature", "")

    try:
        result = await handle_webhook_event(raw_body, sig_header, db)
        return JSONResponse(content=result)
    except ValueError as e:
        logger.error(f"Webhook signature verification failed: {e}")
        raise HTTPException(status_code=400, detail="Invalid webhook signature")
    except Exception as e:
        logger.error(f"Webhook processing error: {e}")
        raise HTTPException(status_code=500, detail="Webhook processing failed")


# ----------------------------------------------------------
# GET /billing/billing-events  (admin/debug — internal)
# ----------------------------------------------------------

@router.get("/billing-events", include_in_schema=False)
def get_billing_events(
    limit: int = 10,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns recent billing events for the current user. For debugging/support."""
    from app.db.models import BillingEvent
    events = (
        db.query(BillingEvent)
        .filter(BillingEvent.user_id == user.id)
        .order_by(BillingEvent.created_at.desc())
        .limit(limit)
        .all()
    )
    return {
        "status": "success",
        "events": [
            {
                "event_type": e.event_type,
                "plan_name": e.plan_name,
                "amount_usd": e.amount_usd,
                "status": e.status,
                "created_at": e.created_at.isoformat() if e.created_at else None,
            }
            for e in events
        ]
    }
