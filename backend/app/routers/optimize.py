# backend/app/routers/optimize.py
# ============================================================
# AI Role Optimizer — OpenRouter-powered via LLMGateway
# Fallback: heuristic ROLE_BUCKETS (only when LLM unavailable)
# ============================================================

import json
import re
import uuid
import logging
from datetime import datetime
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from app.limiter_config import limiter, anon_stricter
from app.utils.request_limits import MAX_SHORT_TEXT
from app.services.llm_gateway import llm_gateway
from app.utils.heuristics import ROLE_BUCKETS

logger = logging.getLogger("neurahire.optimize")
router = APIRouter()


class OptimizeRequest(BaseModel):
    role: str = Field(..., max_length=MAX_SHORT_TEXT)



def _match_bucket(role_lower: str) -> dict:
    """Match role string to closest heuristic bucket."""
    for bucket_key, config in ROLE_BUCKETS.items():
        if bucket_key == "generic":
            continue
        if any(k in role_lower for k in config["keywords"]):
            return bucket_key, config
    return "generic", ROLE_BUCKETS["generic"]


def _build_fallback_response(role: str) -> dict:
    """Build rich fallback response using heuristic data."""
    role_lower = role.lower()
    bucket_key, bucket = _match_bucket(role_lower)
    return {
        "title": role,
        "score": bucket["score"],
        "confidence": "medium",
        "improvements": bucket["improvements"],
        "keywords": bucket["keywords_list"],
        "reasoning": bucket["reasoning"],
        "impact": f"Applying these optimizations can improve your profile match for {role} roles by 8–15%.",
        "market_signals": bucket.get("market_signals", []),
        "ai_fallback": True,
        "engine": "heuristic-fallback-v3",
        "report_id": str(uuid.uuid4()),
        "generated_at": datetime.utcnow().isoformat() + "Z",
    }


def _safe_parse_llm_json(raw: str) -> dict | None:
    """Parse JSON from LLM output, stripping markdown fences."""
    if not raw:
        return None
    # Strip code fences
    text = re.sub(r"```(?:json)?", "", raw, flags=re.IGNORECASE).strip().strip("```").strip()
    # Find first JSON object
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        return None
    candidate = match.group(0)
    # Remove trailing commas before ] or }
    candidate = re.sub(r",\s*([\]}])", r"\1", candidate)
    try:
        return json.loads(candidate)
    except Exception:
        return None


def _validate_and_normalize(parsed: dict, role: str) -> dict:
    """Ensure the LLM response matches the required schema."""
    improvements = parsed.get("improvements", [])
    # Normalize improvements to list of dicts
    normalized_improvements = []
    for imp in improvements[:6]:
        if isinstance(imp, str):
            normalized_improvements.append({
                "title": imp,
                "description": imp,
                "impact": "Medium",
                "difficulty": "Medium",
                "time": "30 minutes",
            })
        elif isinstance(imp, dict):
            normalized_improvements.append({
                "title": str(imp.get("title", imp.get("action", "Recommendation"))),
                "description": str(imp.get("description", imp.get("detail", imp.get("title", "")))),
                "impact": str(imp.get("impact", "Medium")),
                "difficulty": str(imp.get("difficulty", "Medium")),
                "time": str(imp.get("time", imp.get("time_estimate", "30 minutes"))),
            })

    keywords = parsed.get("keywords", [])
    if isinstance(keywords, list):
        keywords = [str(k) for k in keywords[:12]]

    market_signals = parsed.get("market_signals", [])
    if isinstance(market_signals, list):
        market_signals = [str(s) for s in market_signals[:8]]

    score = parsed.get("score", 80)
    try:
        score = int(score)
        score = max(50, min(99, score))
    except Exception:
        score = 80

    confidence_raw = str(parsed.get("confidence", "medium")).lower()
    confidence = confidence_raw if confidence_raw in ("high", "medium", "low") else "medium"

    return {
        "title": role,
        "score": score,
        "confidence": confidence,
        "improvements": normalized_improvements,
        "keywords": keywords,
        "reasoning": str(parsed.get("reasoning", "")).strip()[:600],
        "impact": str(parsed.get("impact", f"Implementing these changes can meaningfully improve your {role} profile match.")).strip()[:300],
        "market_signals": market_signals,
        "ai_fallback": False,
        "engine": "openrouter-llm",
        "report_id": str(uuid.uuid4()),
        "generated_at": datetime.utcnow().isoformat() + "Z",
    }


SYSTEM_PROMPT = """You are an elite ATS strategist, hiring manager, and resume coach with 15+ years of recruiting experience across FAANG, startups, and Fortune 500 companies.

Your job is to analyze a target role and generate precise, actionable resume optimization intelligence.

You must return ONLY valid JSON — no markdown, no explanations outside the JSON object.

The JSON must match this exact schema:
{
  "score": <integer 50-99, realistic optimization potential score>,
  "confidence": "<high|medium|low>",
  "improvements": [
    {
      "title": "<short action title>",
      "description": "<specific, recruiter-grade advice — 1-2 sentences>",
      "impact": "<High|Medium|Low>",
      "difficulty": "<Easy|Medium|Hard>",
      "time": "<realistic time estimate, e.g. '15 minutes', '1 hour', '1 week'>"
    }
  ],
  "keywords": ["<ATS keyword 1>", "<ATS keyword 2>", ...],
  "reasoning": "<2-3 sentence explanation of what recruiters look for in this role and why these recommendations matter>",
  "impact": "<1 sentence summary of expected profile improvement>",
  "market_signals": ["<current market trend 1>", ...]
}

Rules:
- improvements: 4-6 items, each must be specific to the exact role, not generic
- keywords: 8-12 high-value ATS keywords specific to this role and current market
- market_signals: 4-6 current hiring trends for this role
- score: be realistic — 75-92 is typical, not 99
- No trailing commas, no markdown fences"""


@router.post("/optimize-role")
# Available on the public homepage, so anonymous callers get a tighter budget.
@limiter.limit(anon_stricter("10/minute", "3/minute;20/day"))
async def optimize_role(request: Request, payload: OptimizeRequest):
    """
    AI Role Optimizer — routes through LLMGateway (OpenRouter).
    Falls back to heuristic ROLE_BUCKETS only when LLM is unavailable.
    """
    role = payload.role.strip()
    if not role:
        raise HTTPException(status_code=400, detail="Role is required")

    logger.info(f"[RoleOptimizer] Requesting LLM optimization for role: '{role}'")

    user_prompt = f"""Analyze this target role and generate resume optimization intelligence:

Target Role: {role}

Generate 4-6 specific, actionable improvements a candidate should make to their resume to maximize their chances of getting interviews for this exact role. Be specific to the role — not generic career advice.

Return only the JSON object as specified."""

    try:
        raw = await llm_gateway.generate(
            prompt=user_prompt,
            system_instruction=SYSTEM_PROMPT,
            temperature=0.6,
        )

        parsed = _safe_parse_llm_json(raw)
        if parsed:
            result = _validate_and_normalize(parsed, role)
            logger.info(f"[RoleOptimizer] LLM success for '{role}'. Score: {result['score']}, Confidence: {result['confidence']}")
            return result
        else:
            logger.warning(f"[RoleOptimizer] LLM returned unparseable output for '{role}'. Using fallback.")
            return _build_fallback_response(role)

    except Exception as e:
        logger.error(f"[RoleOptimizer] LLM failed for '{role}': {e}. Using fallback.")
        return _build_fallback_response(role)
