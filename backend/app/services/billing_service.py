# backend/app/services/billing_service.py
# ============================================================
# NeuraHire Track 4 - Stripe Billing Service
# All Stripe SDK calls are ISOLATED here.
# Nothing else in the codebase imports stripe directly.
# ============================================================

import os
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional

from sqlalchemy.orm import Session

from app.database import User
from app.billing_plans import PLANS, get_plan, get_monthly_credits, TIER_ORDER

logger = logging.getLogger("neurahire.billing")

# ----------------------------------------------------------
# STRIPE INITIALIZATION (lazy — only loads if key present)
# ----------------------------------------------------------

STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY", "")
STRIPE_WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET", "")
BILLING_ENABLED = os.getenv("BILLING_ENABLED", "True").lower() == "true"

_stripe = None

def _get_stripe():
    """Lazy-load Stripe SDK only when billing is enabled and key is present."""
    global _stripe
    if _stripe is not None:
        return _stripe
    if not STRIPE_SECRET_KEY or STRIPE_SECRET_KEY.startswith("sk_live_..."):
        logger.warning("Stripe not configured. Billing features will be unavailable.")
        return None
    try:
        import stripe
        stripe.api_key = STRIPE_SECRET_KEY
        _stripe = stripe
        logger.info("Stripe SDK initialized successfully.")
        return stripe
    except ImportError:
        logger.error("stripe package not installed. Run: pip install stripe>=8.0.0")
        return None


# ----------------------------------------------------------
# STRIPE TIER MAPPING
# ----------------------------------------------------------

def _tier_from_stripe_price(price_id: str) -> str:
    """Map a Stripe price ID back to an internal tier name."""
    for tier, plan in PLANS.items():
        if price_id in [plan.get("stripe_price_id_monthly"), plan.get("stripe_price_id_yearly")]:
            return tier
    return "free"


# ----------------------------------------------------------
# CUSTOMER MANAGEMENT
# ----------------------------------------------------------

async def get_or_create_stripe_customer(user: User, db: Session) -> Optional[str]:
    """
    Returns existing Stripe customer ID, or creates a new customer.
    Returns None if Stripe is not configured.
    """
    stripe = _get_stripe()
    if not stripe:
        return None

    if user.stripe_customer_id:
        return user.stripe_customer_id

    try:
        customer = stripe.Customer.create(
            email=user.email,
            name=user.name,
            metadata={"neurahire_user_id": str(user.id)}
        )
        user.stripe_customer_id = customer.id
        db.add(user)
        db.commit()
        logger.info(f"Created Stripe customer {customer.id} for user {user.id}")
        return customer.id
    except Exception as e:
        logger.error(f"Failed to create Stripe customer for user {user.id}: {e}")
        return None


# ----------------------------------------------------------
# CHECKOUT SESSION
# ----------------------------------------------------------

async def create_checkout_session(
    user: User,
    plan: str,
    interval: str,
    db: Session,
    success_url: str,
    cancel_url: str,
) -> Optional[str]:
    """
    Creates a Stripe Checkout session.
    If Stripe is unavailable, falls back to a Mock Checkout Mode to instantly upgrade the user.
    """
    stripe = _get_stripe()
    if not stripe:
        # Fail closed: without Stripe configured, checkout must NOT silently
        # grant a paid tier. Local dev can explicitly opt in to mock checkout
        # with ALLOW_MOCK_CHECKOUT=true.
        import os
        if os.getenv("ALLOW_MOCK_CHECKOUT", "").lower() != "true":
            logger.error(
                "Checkout requested but Stripe is not configured. Failing closed "
                "(set ALLOW_MOCK_CHECKOUT=true only for local development)."
            )
            return None
        logger.warning(f"Mock Checkout Mode (ALLOW_MOCK_CHECKOUT=true): upgrading user {user.id} to {plan} without payment.")
        user.subscription_tier = plan
        user.subscription_status = "active"
        user.subscription_id = f"mock_sub_{plan}_{int(datetime.now().timestamp())}"
        
        monthly = get_monthly_credits(plan)
        user.plan_monthly_credits = monthly
        if monthly == -1:
            user.ai_credits = 999999
        elif user.ai_credits < monthly:
            user.ai_credits = monthly
            
        user.billing_cycle_start = datetime.now(timezone.utc)
        user.subscription_expires_at = datetime.now(timezone.utc) + timedelta(days=30 if interval == "monthly" else 365)
        
        db.add(user)
        db.commit()
        
        _log_billing_event(
            user_id=user.id, 
            event_type="checkout.mock", 
            stripe_event_id=f"mock_evt_{int(datetime.now().timestamp())}", 
            customer_id=f"mock_cus_{user.id}", 
            subscription_id=user.subscription_id, 
            plan_name=plan, 
            amount_usd=0, 
            status="completed", 
            raw_payload={"mock": True}, 
            db=db
        )
        return success_url + "?session_id=mock_checkout_success&upgraded=true"

    plan_config = get_plan(plan)
    price_id = (
        plan_config.get("stripe_price_id_monthly")
        if interval == "monthly"
        else plan_config.get("stripe_price_id_yearly")
    )

    if not price_id or "placeholder" in price_id:
        logger.error(f"No valid Stripe price ID configured for plan={plan} interval={interval}")
        return None

    customer_id = await get_or_create_stripe_customer(user, db)

    try:
        session = stripe.checkout.Session.create(
            customer=customer_id,
            payment_method_types=["card"],
            line_items=[{"price": price_id, "quantity": 1}],
            mode="subscription",
            success_url=success_url + "?session_id={CHECKOUT_SESSION_ID}&upgraded=true",
            cancel_url=cancel_url,
            subscription_data={
                "metadata": {
                    "neurahire_user_id": str(user.id),
                    "plan": plan,
                }
            },
            metadata={"neurahire_user_id": str(user.id), "plan": plan},
        )
        logger.info(f"Checkout session created for user {user.id} plan={plan} interval={interval}")
        return session.url
    except Exception as e:
        logger.error(f"Checkout session creation failed for user {user.id}: {e}")
        return None


# ----------------------------------------------------------
# BILLING PORTAL
# ----------------------------------------------------------

async def create_billing_portal_session(user: User, db: Session, return_url: str) -> Optional[str]:
    """Creates a Stripe Customer Portal session for self-serve billing management."""
    stripe = _get_stripe()
    if not stripe:
        return None

    customer_id = user.stripe_customer_id
    if not customer_id:
        customer_id = await get_or_create_stripe_customer(user, db)
    if not customer_id:
        return None

    try:
        session = stripe.billing_portal.Session.create(
            customer=customer_id,
            return_url=return_url,
        )
        return session.url
    except Exception as e:
        logger.error(f"Billing portal session failed for user {user.id}: {e}")
        return None


# ----------------------------------------------------------
# SUBSCRIPTION SYNC (apply Stripe subscription state to user)
# ----------------------------------------------------------

def sync_subscription_to_user(user: User, subscription: dict, db: Session):
    """
    Applies a Stripe subscription object to the user record.
    Called from webhook handlers.
    """
    status = subscription.get("status", "free")
    price_id = None
    try:
        price_id = subscription["items"]["data"][0]["price"]["id"]
    except (KeyError, IndexError):
        pass

    tier = _tier_from_stripe_price(price_id) if price_id else "free"
    plan_config = get_plan(tier)

    user.subscription_tier = tier
    user.subscription_status = status
    user.subscription_id = subscription.get("id")

    # Set expiry from current_period_end
    period_end = subscription.get("current_period_end")
    if period_end:
        user.subscription_expires_at = datetime.fromtimestamp(period_end, tz=timezone.utc)

    period_start = subscription.get("current_period_start")
    if period_start:
        user.billing_cycle_start = datetime.fromtimestamp(period_start, tz=timezone.utc)

    # Update credit allocation (don't reset mid-cycle — only update the max)
    monthly = plan_config["monthly_credits"]
    user.plan_monthly_credits = monthly
    if monthly == -1:
        user.ai_credits = 999999  # Represent unlimited
    elif user.ai_credits < 0:
        user.ai_credits = monthly

    db.add(user)
    db.commit()
    logger.info(f"Synced subscription for user {user.id}: tier={tier} status={status}")


def downgrade_to_free(user: User, db: Session):
    """Resets user to free tier after cancellation or payment failure."""
    from app.billing_plans import get_monthly_credits
    user.subscription_tier = "free"
    user.subscription_status = "free"
    user.subscription_id = None
    user.subscription_expires_at = None
    user.billing_cycle_start = None
    user.plan_monthly_credits = get_monthly_credits("free")
    # Don't reset ai_credits immediately — let them use what they have until cycle end
    db.add(user)
    db.commit()
    logger.info(f"User {user.id} downgraded to free tier")


# ----------------------------------------------------------
# WEBHOOK HANDLERS
# ----------------------------------------------------------

async def handle_webhook_event(raw_body: bytes, sig_header: str, db: Session) -> dict:
    """
    Processes a Stripe webhook event.
    Verifies signature, routes to correct handler.
    Returns {"status": "ok"} or raises ValueError on bad signature.
    """
    stripe = _get_stripe()
    if not stripe:
        return {"status": "billing_disabled"}

    if not STRIPE_WEBHOOK_SECRET:
        logger.warning("Webhook received but STRIPE_WEBHOOK_SECRET not set — skipping verification")
        return {"status": "no_secret"}

    try:
        event = stripe.Webhook.construct_event(raw_body, sig_header, STRIPE_WEBHOOK_SECRET)
    except stripe.error.SignatureVerificationError as e:
        raise ValueError(f"Invalid webhook signature: {e}")

    event_type = event["type"]
    data = event["data"]["object"]
    stripe_event_id = event.get("id")

    logger.info(f"Stripe webhook received: {event_type} [{stripe_event_id}]")

    # Idempotency check — skip already-processed events
    from app.db.models import BillingEvent
    existing = db.query(BillingEvent).filter(BillingEvent.stripe_event_id == stripe_event_id).first()
    if existing:
        logger.info(f"Duplicate webhook event {stripe_event_id} — skipping")
        return {"status": "already_processed"}

    # Route to handler
    if event_type == "checkout.session.completed":
        await _handle_checkout_completed(data, db, stripe_event_id)
    elif event_type in ("customer.subscription.updated", "customer.subscription.created"):
        await _handle_subscription_updated(data, db, stripe_event_id)
    elif event_type == "customer.subscription.deleted":
        await _handle_subscription_deleted(data, db, stripe_event_id)
    elif event_type in ("invoice.payment_failed", "invoice.payment_action_required"):
        await _handle_payment_failed(data, db, stripe_event_id)
    elif event_type == "invoice.paid":
        await _handle_invoice_paid(data, db, stripe_event_id)
    else:
        logger.info(f"Unhandled Stripe event type: {event_type}")

    return {"status": "ok", "event_type": event_type}


async def _handle_checkout_completed(data: dict, db: Session, event_id: str):
    customer_id = data.get("customer")
    subscription_id = data.get("subscription")
    metadata = data.get("metadata", {})

    user = _get_user_by_customer_or_meta(customer_id, metadata, db)
    if not user:
        logger.error(f"No user found for checkout.session.completed customer={customer_id}")
        return

    if subscription_id:
        stripe = _get_stripe()
        if stripe:
            try:
                sub = stripe.Subscription.retrieve(subscription_id)
                sync_subscription_to_user(user, sub, db)
            except Exception as e:
                logger.error(f"Subscription retrieval failed: {e}")

    _log_billing_event(user.id, "checkout.completed", event_id, customer_id, subscription_id, None, None, "completed", data, db)


async def _handle_subscription_updated(data: dict, db: Session, event_id: str):
    customer_id = data.get("customer")
    user = _get_user_by_customer(customer_id, db)
    if user:
        sync_subscription_to_user(user, data, db)
        plan_name = user.subscription_tier
        _log_billing_event(user.id, "subscription.updated", event_id, customer_id, data.get("id"), plan_name, None, data.get("status"), data, db)


async def _handle_subscription_deleted(data: dict, db: Session, event_id: str):
    customer_id = data.get("customer")
    user = _get_user_by_customer(customer_id, db)
    if user:
        _log_billing_event(user.id, "subscription.deleted", event_id, customer_id, data.get("id"), user.subscription_tier, None, "canceled", data, db)
        downgrade_to_free(user, db)


async def _handle_payment_failed(data: dict, db: Session, event_id: str):
    customer_id = data.get("customer")
    amount = data.get("amount_due", 0) / 100 if data.get("amount_due") else None
    user = _get_user_by_customer(customer_id, db)
    if user:
        user.subscription_status = "past_due"
        db.add(user)
        db.commit()
        _log_billing_event(user.id, "payment.failed", event_id, customer_id, None, user.subscription_tier, amount, "past_due", data, db)
        logger.warning(f"Payment failed for user {user.id}")


async def _handle_invoice_paid(data: dict, db: Session, event_id: str):
    customer_id = data.get("customer")
    amount = data.get("amount_paid", 0) / 100 if data.get("amount_paid") else None
    user = _get_user_by_customer(customer_id, db)
    if user:
        # Reset monthly credits on successful renewal
        monthly = get_monthly_credits(user.subscription_tier)
        if monthly != -1:
            user.ai_credits = monthly
            user.credits_reset_at = datetime.now(timezone.utc)
            db.add(user)
            db.commit()
        _log_billing_event(user.id, "invoice.paid", event_id, customer_id, None, user.subscription_tier, amount, "paid", data, db)
        logger.info(f"Invoice paid for user {user.id}: ${amount}")


# ----------------------------------------------------------
# INTERNAL HELPERS
# ----------------------------------------------------------

def _get_user_by_customer(customer_id: str, db: Session) -> Optional[User]:
    if not customer_id:
        return None
    return db.query(User).filter(User.stripe_customer_id == customer_id).first()


def _get_user_by_customer_or_meta(customer_id: str, metadata: dict, db: Session) -> Optional[User]:
    user = _get_user_by_customer(customer_id, db)
    if user:
        return user
    user_id_str = metadata.get("neurahire_user_id")
    if user_id_str:
        try:
            return db.query(User).filter(User.id == int(user_id_str)).first()
        except (ValueError, TypeError):
            pass
    return None


def _log_billing_event(
    user_id, event_type, stripe_event_id, customer_id,
    subscription_id, plan_name, amount_usd, status, raw_payload, db
):
    try:
        from app.db.models import BillingEvent
        event = BillingEvent(
            user_id=user_id,
            event_type=event_type,
            stripe_event_id=stripe_event_id,
            stripe_customer_id=customer_id,
            stripe_subscription_id=subscription_id,
            plan_name=plan_name,
            amount_usd=amount_usd,
            status=status,
            raw_payload=raw_payload,
        )
        db.add(event)
        db.commit()
    except Exception as e:
        logger.warning(f"BillingEvent log failed (non-critical): {e}")
        db.rollback()


# ----------------------------------------------------------
# SUBSCRIPTION INFO FOR API RESPONSES
# ----------------------------------------------------------

def get_subscription_info(user: User) -> dict:
    """Returns a safe subscription summary for the /billing/subscription endpoint."""
    from app.billing_plans import get_plans_safe, get_plan
    plan_config = get_plan(user.subscription_tier)
    monthly = plan_config["monthly_credits"]

    credits_remaining = user.ai_credits
    credits_max = user.plan_monthly_credits if user.plan_monthly_credits != -1 else -1
    credits_pct = None
    if credits_max and credits_max > 0:
        credits_pct = round((credits_remaining / credits_max) * 100, 1)

    expires_at = None
    if user.subscription_expires_at:
        dt = user.subscription_expires_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        expires_at = dt.isoformat()

    reset_at = None
    if user.credits_reset_at:
        dt = user.credits_reset_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        reset_at = dt.isoformat()

    return {
        "plan": user.subscription_tier,
        "status": user.subscription_status or "free",
        "credits_remaining": credits_remaining,
        "credits_max": credits_max,
        "credits_pct": credits_pct,
        "expires_at": expires_at,
        "credits_reset_at": reset_at,
        "stripe_customer_id": bool(user.stripe_customer_id),  # boolean only, never expose actual ID
        "plan_config": {
            "name": plan_config["name"],
            "price_monthly_usd": plan_config["price_monthly_usd"],
            "features": plan_config["features"],
            "badge_color": plan_config.get("badge_color", "#71717a"),
        },
        "billing_enabled": BILLING_ENABLED,
    }
