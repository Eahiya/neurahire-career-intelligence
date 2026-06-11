# backend/app/config/plans.py
# ============================================================
# NeuraHire Track 4 - Centralized Plan Configuration
# Single source of truth for all subscription tiers.
# Change pricing/limits HERE only - no other file needs editing.
# ============================================================

import os

# ----------------------------------------------------------
# PLAN DEFINITIONS
# ----------------------------------------------------------
PLANS = {
    "free": {
        "name": "Free",
        "display_name": "Free",
        "price_monthly_usd": 0,
        "price_yearly_usd": 0,
        "stripe_price_id_monthly": None,
        "stripe_price_id_yearly": None,
        "monthly_credits": 50,
        "description": "Get started with AI-powered resume analysis",
        "badge_color": "#71717a",
        "features": {
            "resume_scans": 5,
            "interview_sessions": 2,
            "ai_rewrites": False,
            "studio_exports": 1,
            "recruiter_simulation": False,
            "career_strategist": False,
            "priority_processing": False,
            "watermark_free_exports": False,
            "advanced_ats": False,
            "career_intelligence": True,  # Basic only
            "market_intelligence": False,
            "cover_letter": 2,
            "opportunities_tracking": 5,
        },
        "credit_costs": {
            "resume_scan": 5,
            "resume_text_analyze": 3,
            "opportunity_insight": 8,
            "career_trajectory": 8,
            "recruiter_simulation": 10,
            "interview_session": 15,
            "cover_letter": 5,
            "role_optimizer": 5,
            "ai_rewrite": 3,
        }
    },

    "pro": {
        "name": "Pro",
        "display_name": "Pro",
        "price_monthly_usd": 19,
        "price_yearly_usd": 190,
        "stripe_price_id_monthly": os.getenv("STRIPE_PRO_MONTHLY_PRICE_ID", "price_pro_monthly_placeholder"),
        "stripe_price_id_yearly": os.getenv("STRIPE_PRO_YEARLY_PRICE_ID", "price_pro_yearly_placeholder"),
        "monthly_credits": 500,
        "description": "For serious job seekers ready to stand out",
        "badge_color": "#6366f1",
        "popular": True,
        "features": {
            "resume_scans": 50,
            "interview_sessions": 20,
            "ai_rewrites": True,
            "studio_exports": 10,
            "recruiter_simulation": True,
            "career_strategist": False,
            "priority_processing": False,
            "watermark_free_exports": True,
            "advanced_ats": True,
            "career_intelligence": True,
            "market_intelligence": True,
            "cover_letter": 20,
            "opportunities_tracking": 50,
        },
        "credit_costs": {
            "resume_scan": 4,
            "resume_text_analyze": 2,
            "opportunity_insight": 6,
            "career_trajectory": 6,
            "recruiter_simulation": 8,
            "interview_session": 12,
            "cover_letter": 4,
            "role_optimizer": 4,
            "ai_rewrite": 2,
        }
    },

    "premium": {
        "name": "Premium",
        "display_name": "Premium",
        "price_monthly_usd": 49,
        "price_yearly_usd": 490,
        "stripe_price_id_monthly": os.getenv("STRIPE_PREMIUM_MONTHLY_PRICE_ID", "price_premium_monthly_placeholder"),
        "stripe_price_id_yearly": os.getenv("STRIPE_PREMIUM_YEARLY_PRICE_ID", "price_premium_yearly_placeholder"),
        "monthly_credits": -1,  # -1 = unlimited
        "description": "The complete AI career operating system",
        "badge_color": "#f59e0b",
        "features": {
            "resume_scans": -1,
            "interview_sessions": -1,
            "ai_rewrites": True,
            "studio_exports": -1,
            "recruiter_simulation": True,
            "career_strategist": True,
            "priority_processing": True,
            "watermark_free_exports": True,
            "advanced_ats": True,
            "career_intelligence": True,
            "market_intelligence": True,
            "cover_letter": -1,
            "opportunities_tracking": -1,
        },
        "credit_costs": {
            "resume_scan": 3,
            "resume_text_analyze": 1,
            "opportunity_insight": 4,
            "career_trajectory": 4,
            "recruiter_simulation": 5,
            "interview_session": 8,
            "cover_letter": 3,
            "role_optimizer": 3,
            "ai_rewrite": 1,
        }
    }
}

# Tier ordering for comparison (higher index = higher tier)
TIER_ORDER = ["free", "pro", "premium"]

# ----------------------------------------------------------
# HELPER FUNCTIONS
# ----------------------------------------------------------

def get_plan(tier: str) -> dict:
    """Returns plan config for a given tier. Falls back to free."""
    return PLANS.get(tier, PLANS["free"])


def get_credit_cost(tier: str, feature: str) -> int:
    """Returns credit cost for a feature at a given plan tier."""
    plan = get_plan(tier)
    return plan["credit_costs"].get(feature, 5)


def is_feature_allowed(tier: str, feature: str) -> bool:
    """Check if a feature is allowed for the given tier."""
    plan = get_plan(tier)
    val = plan["features"].get(feature, False)
    if val is False:
        return False
    if val == 0:
        return False
    return True  # True, -1, or positive integer = allowed


def get_monthly_credits(tier: str) -> int:
    """Returns monthly credit allocation for a tier. -1 = unlimited."""
    return get_plan(tier).get("monthly_credits", 50)


def is_higher_tier(user_tier: str, required_tier: str) -> bool:
    """Returns True if user_tier >= required_tier."""
    user_idx = TIER_ORDER.index(user_tier) if user_tier in TIER_ORDER else 0
    req_idx = TIER_ORDER.index(required_tier) if required_tier in TIER_ORDER else 0
    return user_idx >= req_idx


def get_plans_safe() -> list:
    """Returns plan list safe for public API exposure (no Stripe secret keys)."""
    safe_plans = []
    for tier, plan in PLANS.items():
        safe_plans.append({
            "tier": tier,
            "name": plan["name"],
            "display_name": plan["display_name"],
            "price_monthly_usd": plan["price_monthly_usd"],
            "price_yearly_usd": plan["price_yearly_usd"],
            "monthly_credits": plan["monthly_credits"],
            "description": plan["description"],
            "badge_color": plan["badge_color"],
            "popular": plan.get("popular", False),
            "features": plan["features"],
        })
    return safe_plans
