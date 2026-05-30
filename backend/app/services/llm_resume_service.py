# ===============================================
# 🚀 backend/app/services/llm_resume_service.py
# Gemini Resume Generator (v4.0 – Centralized Gateway Architecture)
# ===============================================

import json
import re
import asyncio
from typing import Dict, Any
from app.services.llm_gateway import llm_gateway

# =================================================
# 🧠 Helpers
# =================================================
def _safe_json_load(text: str) -> Dict[str, Any] | None:
    """Attempt to safely extract and parse JSON from LLM output."""
    if not text:
        return None

    # Remove code fences if any
    text = re.sub(r"```.*?```", "", text, flags=re.DOTALL).strip()

    # Extract first JSON object
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        return None

    candidate = match.group(0)

    # Remove trailing commas
    candidate = re.sub(r",\s*([\]}])", r"\1", candidate)

    try:
        return json.loads(candidate)
    except Exception:
        return None


def _sanitize_output(parsed: Dict[str, Any]) -> Dict[str, Any]:
    """Ensure strict output schema."""
    return {
        "summary": str(parsed.get("summary", "")).strip(),
        "skills": list(dict.fromkeys(parsed.get("skills", [])))[:15],
        "expBullets": list(dict.fromkeys(parsed.get("expBullets", [])))[:8],
        "tips": list(dict.fromkeys(parsed.get("tips", [])))[:5],
    }


# =================================================
# 🧠 AI Resume Generation
# =================================================
async def generate_resume_content(
    name: str,
    role: str,
    tone: str,
    summary_hints: str,
    skills: str,
    experience_hints: str,
) -> Dict[str, Any]:
    """
    Generates structured resume content using unified LLM Gateway.
    Enforces JSON schema with multi-level fallback.
    """

    prompt = f"""
You are an expert AI resume coach.

STRICT REQUIREMENT:
Return ONLY valid JSON matching this schema exactly.

{{
  "summary": "3–5 professional sentences tailored to role and tone",
  "skills": ["skill1", "skill2", "skill3"],
  "expBullets": ["Action-oriented bullet 1", "Action-oriented bullet 2"],
  "tips": ["Short career tip 1", "Short career tip 2"]
}}

Rules:
- No markdown
- No explanations
- No extra keys
- No trailing commas

Tone: {tone or "Professional"}
Target Role: {role or "General"}
Candidate Name: {name or "N/A"}
Summary Hints: {summary_hints or "N/A"}
Skills Input: {skills or "N/A"}
Experience Hints: {experience_hints or "N/A"}
"""

    try:
        # Route generative request through the unified gateway
        raw_text = await llm_gateway.generate(prompt=prompt, temperature=0.65)
        raw_text = raw_text.strip()

        # === 1️⃣ Strict JSON parse ===
        try:
            parsed = json.loads(raw_text)
            return _sanitize_output(parsed)
        except Exception:
            pass

        # === 2️⃣ Safe JSON extraction ===
        parsed = _safe_json_load(raw_text)
        if parsed:
            return _sanitize_output(parsed)

        # === 3️⃣ Heuristic fallback ===
        summary = raw_text[:400].strip()
        skills_found = re.findall(r"\b[a-zA-Z][a-zA-Z+\#\.]{2,}\b", raw_text)

        return {
            "summary": summary,
            "skills": list(dict.fromkeys(skills_found))[:10],
            "expBullets": [],
            "tips": [
                "Use strong action verbs in experience sections.",
                "Quantify impact wherever possible.",
                "Align keywords with the job description.",
            ],
        }

    except Exception as e:
        print("❌ LLM Gateway Resume Generation Exception:", e)
        return {
            "summary": "Unable to generate AI content at this time.",
            "skills": [],
            "expBullets": [],
            "tips": [
                "Include concrete business performance metrics under experience sections.",
                "Highlight target systems engineering and delivery tools."
            ],
        }
