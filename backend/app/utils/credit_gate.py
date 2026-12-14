# backend/app/utils/credit_gate.py
# ============================================================
# NeuraHire Track 4 - Credit Gate & Feature Gate
# FastAPI-compatible dependency system for:
#   - AI credit deduction before LLM calls
#   - Plan-based feature access control
#   - Graceful 402/403 with upgrade metadata
# ============================================================

import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db, User
from app.billing_plans import get_plan, get_credit_cost, is_higher_tier, get_monthly_credits

logger = logging.getLogger("neurahire.billing")


# ----------------------------------------------------------
# CREDIT RESET LOGIC (inline, called before every gate check)
# ----------------------------------------------------------

def maybe_reset_credits(user: User, db: Session) -> bool:
    """
    Resets user's AI credits if the billing cycle has rolled over.
    Called automatically before credit gate checks.
    Returns True if credits were reset.
    """
    now = datetime.now(timezone.utc)
    monthly_credits = get_monthly_credits(user.subscription_tier)

    # Unlimited plan — no reset needed
    if monthly_credits == -1:
        return False

    # No reset date set yet — initialize it
    if user.credits_reset_at is None:
        user.credits_reset_at = now
        user.ai_credits = monthly_credits
        user.plan_monthly_credits = monthly_credits
        db.commit()
        return True

    # Check if a full month has elapsed since last reset
    reset_dt = user.credits_reset_at
    if reset_dt.tzinfo is None:
        reset_dt = reset_dt.replace(tzinfo=timezone.utc)

    months_elapsed = (now.year - reset_dt.year) * 12 + (now.month - reset_dt.month)
    if months_elapsed >= 1:
        logger.info(f"Resetting monthly credits for user {user.id}: {user.ai_credits} -> {monthly_credits}")
        user.ai_credits = monthly_credits
        user.plan_monthly_credits = monthly_credits
        user.credits_reset_at = now
        db.commit()
        return True

    return False


# ----------------------------------------------------------
# UPGRADE PAYLOAD HELPER
# ----------------------------------------------------------

def _upgrade_payload(required_plan: str, feature: str) -> dict:
    return {
        "required_plan": required_plan,
        "feature": feature,
        "upgrade_url": "/pricing",
        "message": f"This feature requires the {required_plan.title()} plan. Upgrade to unlock it."
    }


# ----------------------------------------------------------
# CREDIT GATE CLASS (use as FastAPI Depends)
# ----------------------------------------------------------

class CreditGate:
    """
    FastAPI dependency that checks and deducts AI credits before a route executes.

    Usage:
        @router.post("/my-route")
        async def my_route(
            user: User = Depends(get_current_user),
            _gate: None = Depends(CreditGate(feature="resume_scan")),
            db: Session = Depends(get_db),
        ):
            ...

    Raises HTTP 402 if insufficient credits.
    Logs usage to UsageLog table.
    """

    def __init__(self, feature: str, override_cost: Optional[int] = None):
        self.feature = feature
        self.override_cost = override_cost

    def __call__(self, request: Request, db: Session = Depends(get_db)):
        # We need user from request.state (set by auth middleware approach)
        # However since we use Depends(get_current_user) in routes, we get
        # the user from there. This class is used alongside get_current_user.
        # User is passed via the route's user parameter — we inject via closure.
        return self  # Actual check happens via check() method below

    def check(self, user: User, db: Session) -> int:
        """
        Validates and deducts credits. Returns credits_after.
        Call this at the start of any credit-gated route handler.
        """
        tier = user.subscription_tier or "free"
        plan = get_plan(tier)
        monthly_credits = plan["monthly_credits"]

        # Run monthly reset if needed
        maybe_reset_credits(user, db)
        db.refresh(user)

        # Unlimited plan — skip credit check
        if monthly_credits == -1:
            self._log_usage(user, db, cost=0, before=user.ai_credits, after=user.ai_credits)
            return user.ai_credits

        # Calculate cost
        cost = self.override_cost if self.override_cost is not None else get_credit_cost(tier, self.feature)

        # Check balance
        if user.ai_credits < cost:
            logger.warning(f"User {user.id} out of credits: has {user.ai_credits}, needs {cost}")
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail={
                    "error": "insufficient_credits",
                    "credits_remaining": user.ai_credits,
                    "credits_required": cost,
                    "feature": self.feature,
                    "upgrade_url": "/pricing",
                    "message": "You've used all your AI credits for this month. Upgrade for more."
                }
            )

        # Deduct atomically
        credits_before = user.ai_credits
        user.ai_credits = max(0, user.ai_credits - cost)
        credits_after = user.ai_credits

        try:
            db.add(user)
            db.commit()
            db.refresh(user)
        except Exception as e:
            db.rollback()
            logger.error(f"Credit deduction failed for user {user.id}: {e}")
            raise HTTPException(status_code=500, detail="Credit deduction failed. Please retry.")

        # Log usage
        self._log_usage(user, db, cost=cost, before=credits_before, after=credits_after)

        logger.info(f"User {user.id} [{tier}] used {cost} credits for '{self.feature}'. Remaining: {credits_after}")
        return credits_after

    def refund(self, user_id: int) -> None:
        """Give back what check() took when the AI then failed to deliver.

        Uses its own session, so it also works inside a streaming response,
        after the request's session has closed. Never raises.
        """
        from app.database import SessionLocal
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.id == user_id).first()
            if not user or get_monthly_credits(user.subscription_tier) == -1:
                return
            tier = user.subscription_tier or "free"
            cost = self.override_cost if self.override_cost is not None else get_credit_cost(tier, self.feature)
            before = user.ai_credits or 0
            user.ai_credits = before + cost
            db.commit()
            self._log_usage(user, db, cost=-cost, before=before, after=user.ai_credits)
            logger.info(f"Refunded {cost} credits to user {user_id} for failed '{self.feature}'")
        except Exception as e:
            db.rollback()
            logger.error(f"Credit refund failed for user {user_id}: {e}")
        finally:
            db.close()

    def _log_usage(self, user: User, db: Session, cost: int, before: int, after: int):
        """Log usage to UsageLog table for analytics."""
        try:
            from app.db.models import UsageLog
            log = UsageLog(
                user_id=user.id,
                feature=self.feature,
                credits_cost=cost,
                credits_before=before,
                credits_after=after,
                subscription_tier=user.subscription_tier,
            )
            db.add(log)
            db.commit()
        except Exception as e:
            logger.warning(f"UsageLog write failed (non-critical): {e}")
            db.rollback()


def charge_if_signed_in(gate: "CreditGate", user: Optional[User], db: Session) -> Optional[int]:
    """Charge signed-in callers; anonymous ones (public homepage tools) are
    held back by rate limits and the daily AI cap instead. Returns the user
    id to refund if the AI then fails, or None when nothing was charged."""
    if user is None:
        return None
    gate.check(user, db)
    return user.id


# ----------------------------------------------------------
# FEATURE GATE CLASS (use as FastAPI Depends)
# ----------------------------------------------------------

class FeatureGate:
    """
    FastAPI dependency that checks if a user's plan includes a feature.

    Usage:
        @router.post("/premium-route")
        async def my_route(
            user: User = Depends(get_current_user),
            _: None = Depends(FeatureGate(feature="recruiter_simulation", required_plan="pro")),
        ):
            ...

    Raises HTTP 403 with upgrade metadata if not allowed.
    """

    def __init__(self, feature: str, required_plan: str = "pro"):
        self.feature = feature
        self.required_plan = required_plan

    def check(self, user: User) -> bool:
        """Check feature access. Raises 403 if not allowed."""
        tier = user.subscription_tier or "free"

        if not is_higher_tier(tier, self.required_plan):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={
                    "error": "feature_not_available",
                    "feature": self.feature,
                    "required_plan": self.required_plan,
                    "current_plan": tier,
                    "upgrade_url": "/pricing",
                    "message": f"'{self.feature}' requires the {self.required_plan.title()} plan or higher."
                }
            )
        return True


# ----------------------------------------------------------
# CONVENIENCE GATE INSTANCES (pre-configured)
# ----------------------------------------------------------

GATE_RESUME_SCAN = CreditGate(feature="resume_scan")
GATE_RESUME_TEXT = CreditGate(feature="resume_text_analyze")
GATE_OPPORTUNITY_INSIGHT = CreditGate(feature="opportunity_insight")
GATE_CAREER_TRAJECTORY = CreditGate(feature="career_trajectory")
GATE_RECRUITER_SIM = CreditGate(feature="recruiter_simulation")
GATE_INTERVIEW = CreditGate(feature="interview_session")
GATE_COVER_LETTER = CreditGate(feature="cover_letter")
GATE_ROLE_OPTIMIZER = CreditGate(feature="role_optimizer")
GATE_AI_REWRITE = CreditGate(feature="ai_rewrite")

FEATURE_RECRUITER_SIM = FeatureGate(feature="recruiter_simulation", required_plan="pro")
FEATURE_CAREER_STRATEGIST = FeatureGate(feature="career_strategist", required_plan="premium")
FEATURE_PRIORITY = FeatureGate(feature="priority_processing", required_plan="premium")
