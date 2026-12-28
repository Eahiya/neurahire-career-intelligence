# ===============================================
# backend/app/routers/resume.py
# SSE Streaming + Non-streaming Resume AI Endpoints (Gateway Architecture)
# ===============================================

import json
import re
import asyncio
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.services.llm_gateway import llm_gateway
_model = None
from app.auth import get_current_user
from app.limiter_config import limiter
from sqlalchemy.orm import Session
from app.database import get_db
from app.utils.credit_gate import GATE_AI_REWRITE
from app.utils.request_limits import MAX_SHORT_TEXT, MAX_MEDIUM_TEXT, MAX_LONG_TEXT

logger = logging.getLogger("neurahire.resume_router")
# Resume Studio is a signed-in feature; every endpoint here calls a paid LLM.
router = APIRouter(dependencies=[Depends(get_current_user)])

# ─── Request schema ────────────────────────────
class ResumeInput(BaseModel):
    name: Optional[str] = Field(None, max_length=MAX_SHORT_TEXT)
    role: Optional[str] = Field(None, max_length=MAX_SHORT_TEXT)
    tone: Optional[str] = Field("professional", max_length=MAX_SHORT_TEXT)
    summaryHints: Optional[str] = Field(None, max_length=MAX_MEDIUM_TEXT)
    mySkills: Optional[str] = Field(None, max_length=MAX_MEDIUM_TEXT)
    experienceHints: Optional[str] = Field(None, max_length=MAX_LONG_TEXT)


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


# ─── SSE Streaming Endpoint ────────────────────
@router.post("/ai-stream")
@limiter.limit("10/minute")
async def ai_stream(request: Request, data: ResumeInput):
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
            # No fabricated resume content: signal an honest failure the client
            # surfaces as "generation unavailable" instead of fake AI output.
            logger.error(f"❌ Centralized streaming router error: {e}")
            yield sse({"error": "AI generation is temporarily unavailable. Please try again.", "done": True})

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
@limiter.limit("10/minute")
async def ai_resume_feedback(request: Request, data: ResumeInput):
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
    bullet: str = Field(..., max_length=MAX_MEDIUM_TEXT)
    role: Optional[str] = Field(None, max_length=MAX_SHORT_TEXT)
    tone: Optional[str] = Field("professional", max_length=MAX_SHORT_TEXT)


# ─── POST /rewrite-bullet (SSE Streaming) ─────────────
@router.post("/rewrite-bullet")
@limiter.limit("30/minute")
async def rewrite_bullet(
    request: Request,
    data: BulletRewriteInput,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    SSE streaming endpoint that rewrites a resume bullet into
    a recruiter-grade, impactful statement using a powerful
    action verb and quantified metrics where possible.
    """
    GATE_AI_REWRITE.check(user, db)
    user_id = user.id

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
            GATE_AI_REWRITE.refund(user_id)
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
@limiter.limit("30/minute")
async def enhance_achievement(
    request: Request,
    data: BulletRewriteInput,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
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

    GATE_AI_REWRITE.check(user, db)
    try:
        result = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        return {"enhanced": result.strip()}
    except Exception as e:
        logger.error(f"\u274c enhance-achievement error: {e}")
        GATE_AI_REWRITE.refund(user.id)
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
    content: str = Field(..., max_length=MAX_LONG_TEXT)
    target_tone: str = Field("professional", max_length=MAX_SHORT_TEXT)
    role: Optional[str] = Field(None, max_length=MAX_SHORT_TEXT)


# ─── POST /rewrite-tone (SSE Streaming) ───────────────
@router.post("/rewrite-tone")
@limiter.limit("20/minute")
async def rewrite_tone(
    request: Request,
    data: ToneRewriteInput,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    SSE streaming endpoint that rewrites resume content with
    a specified tone (executive, technical, minimal, startup,
    leadership, product, or professional). Returns a JSON
    object containing the rewritten content once the stream
    is complete.
    """
    GATE_AI_REWRITE.check(user, db)
    user_id = user.id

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
            GATE_AI_REWRITE.refund(user_id)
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
