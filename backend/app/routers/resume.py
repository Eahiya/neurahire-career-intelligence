# ===============================================
# backend/app/routers/resume.py
# SSE Streaming + Non-streaming Resume AI Endpoints (Gateway Architecture)
# ===============================================

import json
import re
import asyncio
import logging
from typing import List, Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.services.llm_gateway import llm_gateway
_model = None
from app.config import settings

logger = logging.getLogger("neurahire.resume_router")
router = APIRouter()

# ─── Request schema ────────────────────────────
class ResumeInput(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    tone: Optional[str] = "professional"
    summaryHints: Optional[str] = None
    mySkills: Optional[str] = None
    experienceHints: Optional[str] = None


# ─── Prompt builder ────────────────────────────
def _build_prompt(data: ResumeInput) -> str:
    return f"""You are an expert AI career intelligence coach.

STRICT REQUIREMENT:
Return ONLY valid JSON matching this schema exactly.

{{
  "summary": "3-5 professional sentences tailored to role and tone",
  "skills": ["skill1", "skill2", "skill3"],
  "expBullets": ["Action-oriented bullet 1", "Action-oriented bullet 2"],
  "tips": ["Short career tip 1", "Short career tip 2"]
}}

Rules:
- No markdown fences
- No explanations outside the JSON
- No extra keys
- No trailing commas

Tone: {data.tone or "Professional"}
Target Role: {data.role or "General"}
Candidate Name: {data.name or "N/A"}
Summary Hints: {data.summaryHints or "N/A"}
Skills Input: {data.mySkills or "N/A"}
Experience Hints: {data.experienceHints or "N/A"}
"""


# ─── Helpers ────────────────────────────────────
def _safe_json_extract(text: str):
    """Try to extract a JSON object from text."""
    text = re.sub(r"```(?:json)?", "", text).strip()
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        return None
    candidate = re.sub(r",\s*([\]}])", r"\1", match.group(0))
    try:
        return json.loads(candidate)
    except Exception:
        return None


def _sanitize(obj: dict) -> dict:
    return {
        "summary": str(obj.get("summary", "")).strip(),
        "skills": list(dict.fromkeys(obj.get("skills", [])))[:15],
        "expBullets": list(dict.fromkeys(obj.get("expBullets", [])))[:8],
        "tips": list(dict.fromkeys(obj.get("tips", [])))[:5],
    }


def _fallback_response(name: str, role: str, tone: str) -> dict:
    """Offline fallback when external services are fully offline."""
    role_display = role or "Candidate"
    return {
        "summary": (
            f"{name or 'The candidate'} — Results-driven {role_display} "
            f"with a focus on delivering measurable outcomes and clear communication."
        ),
        "skills": ["Communication", "Problem Solving", "Teamwork"],
        "expBullets": [
            "Improved an end-to-end project with measurable outcomes.",
            "Collaborated a prototype and refined it based on feedback.",
            "Delivered collaboration across teams effectively.",
        ],
        "tips": [
            "Add measurable impact (%, time saved, revenue).",
            "Start bullets with strong action verbs.",
            "Mix hard and soft skills effectively.",
            "Keep projects concise and result-oriented.",
        ],
    }


# ─── SSE Streaming Endpoint ────────────────────
@router.post("/ai-stream")
async def ai_stream(data: ResumeInput):
    """
    Server-Sent Events endpoint that streams resume AI content
    progressively to the frontend.
    """

    async def event_generator():
        # Helper to send an SSE event
        def sse(payload):
            return f"data: {json.dumps(payload)}\n\n"

        prompt = _build_prompt(data)
        accumulated_text = ""

        try:
            # Leverage central gateway stream
            async for chunk in llm_gateway.generate_stream(
                prompt=prompt,
                temperature=0.65
            ):
                if not chunk:
                    continue

                accumulated_text += chunk

                # Try to parse the accumulated text as JSON on each chunk
                parsed = _safe_json_extract(accumulated_text)
                if parsed:
                    # We got a complete JSON — send it and finish
                    yield sse({"result": _sanitize(parsed), "done": True})
                    return

                # Send raw text chunk so frontend can display it progressively
                yield sse({"chunk": chunk})

                # Small delay to avoid flooding
                await asyncio.sleep(0.02)

            # Stream finished — try final parse of accumulated text
            parsed = _safe_json_extract(accumulated_text)
            if parsed:
                yield sse({"result": _sanitize(parsed), "done": True})
            else:
                # Couldn't parse JSON — send what we have as summary
                yield sse({
                    "result": {
                        "summary": accumulated_text[:800].strip(),
                        "skills": [],
                        "expBullets": [],
                        "tips": [
                            "Use strong action verbs in experience sections.",
                            "Quantify impact wherever possible.",
                            "Align keywords with the job description.",
                        ],
                    },
                    "done": True
                })

        except Exception as e:
            logger.error(f"❌ Centralized streaming router error: {e}")
            # Fallback on error
            fallback = _fallback_response(data.name, data.role, data.tone)
            yield sse({"result": fallback, "done": True})

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


# ─── Non-streaming Endpoint (kept for compatibility) ──
@router.post("/ai-feedback")
async def ai_resume_feedback(data: ResumeInput):
    """Non-streaming endpoint — returns full JSON at once."""
    from app.services.llm_resume_service import generate_resume_content

    try:
        result = await generate_resume_content(
            name=data.name,
            role=data.role,
            tone=data.tone,
            summary_hints=data.summaryHints,
            skills=data.mySkills,
            experience_hints=data.experienceHints,
        )
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Shared schema for bullet/achievement endpoints ────
class BulletRewriteInput(BaseModel):
    bullet: str
    role: Optional[str] = None
    tone: Optional[str] = "professional"


# ─── POST /rewrite-bullet (SSE Streaming) ─────────────
@router.post("/rewrite-bullet")
async def rewrite_bullet(data: BulletRewriteInput):
    """
    SSE streaming endpoint that rewrites a resume bullet into
    a recruiter-grade, impactful statement using a powerful
    action verb and quantified metrics where possible.
    """

    async def event_generator():
        prompt = (
            f"You are an elite career coach and professional resume writer. "
            f"Rewrite this resume bullet to be recruiter-grade and impactful. "
            f"Rules: Start with a powerful action verb (Led, Built, Designed, Reduced, "
            f"Increased, Launched, Scaled, etc.). Include specific metrics or quantified "
            f"impact where possible. Be concise: max 1-2 sentences. "
            f"Match the {data.tone} tone. "
            f"Role-appropriate for: {data.role or 'General'}. "
            f'Original bullet: "{data.bullet}". '
            f"Return ONLY the rewritten bullet. No quotes, no explanations."
        )

        try:
            async for chunk in llm_gateway.generate_stream(
                prompt=prompt,
                temperature=0.7,
            ):
                if not chunk:
                    continue
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
                await asyncio.sleep(0.01)

            yield f"data: {json.dumps({'done': True})}\n\n"

        except Exception as e:
            logger.error(f"\u274c rewrite-bullet streaming error: {e}")
            yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


# ─── POST /enhance-achievement (Non-streaming) ─────────
@router.post("/enhance-achievement")
async def enhance_achievement(data: BulletRewriteInput):
    """
    Non-streaming endpoint that transforms a raw achievement
    into a powerful, quantified, single-sentence statement
    ready for a recruiter-grade resume.
    """
    prompt = (
        f"You are an expert resume coach. Transform this achievement into a powerful, "
        f"quantified, impactful single sentence. "
        f'Achievement: "{data.bullet}". '
        f"Target Role: {data.role or 'General'}. "
        f"Rules: Start with a strong action verb. Add specific numbers, percentages, "
        f"or impact metrics. One sentence. Make it recruiter-grade. "
        f"Return ONLY the enhanced achievement sentence. No explanations."
    )

    try:
        result = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        return {"enhanced": result.strip()}
    except Exception as e:
        logger.error(f"\u274c enhance-achievement error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ─── Tone description map (module-level, shared) ───────
_TONE_DESCRIPTIONS: dict = {
    "executive": "senior executive, strategic, authoritative, leadership and business impact",
    "technical": "technically precise, domain terminology, engineering excellence",
    "minimal": "clean, concise, every word earns its place",
    "startup": "dynamic, entrepreneurial, growth-focused, bias for action",
    "leadership": "people-first, mentoring culture, organizational impact",
    "product": "user-centric, data-driven, product outcomes and market impact",
}


# ─── Shared schema for tone-rewrite endpoint ──────────
class ToneRewriteInput(BaseModel):
    content: str
    target_tone: str = "professional"
    role: Optional[str] = None


# ─── POST /rewrite-tone (SSE Streaming) ───────────────
@router.post("/rewrite-tone")
async def rewrite_tone(data: ToneRewriteInput):
    """
    SSE streaming endpoint that rewrites resume content with
    a specified tone (executive, technical, minimal, startup,
    leadership, product, or professional). Returns a JSON
    object containing the rewritten content once the stream
    is complete.
    """

    async def event_generator():
        tone_desc = _TONE_DESCRIPTIONS.get(
            data.target_tone.lower(),
            data.target_tone,  # fallback: use the tone label itself
        )

        prompt = (
            f"You are an elite resume strategist. "
            f"Rewrite this resume content with a {data.target_tone} tone. "
            f"Tone style: {tone_desc}. "
            f"Target role: {data.role or 'General'}. "
            f"Content: {data.content}. "
            f'Return ONLY a JSON object: {{"rewritten": "the rewritten content"}}. '
            f"No markdown fences."
        )

        accumulated = ""

        try:
            async for chunk in llm_gateway.generate_stream(
                prompt=prompt,
                temperature=0.75,
            ):
                if not chunk:
                    continue
                accumulated += chunk
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
                await asyncio.sleep(0.01)

            # Attempt to extract a structured JSON result from the full response
            parsed = _safe_json_extract(accumulated)
            if parsed and "rewritten" in parsed:
                yield f"data: {json.dumps({'result': parsed['rewritten'], 'done': True})}\n\n"
            else:
                yield f"data: {json.dumps({'result': accumulated.strip(), 'done': True})}\n\n"

        except Exception as e:
            logger.error(f"\u274c rewrite-tone streaming error: {e}")
            yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
