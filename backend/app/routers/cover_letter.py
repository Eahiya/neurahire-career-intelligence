import asyncio
import logging
import json
from fastapi import APIRouter, HTTPException, Form, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from app.limiter_config import limiter
from app.services.llm_gateway import llm_gateway

router = APIRouter()
logger = logging.getLogger("neurahire.cover_letter")

class RewriteRequest(BaseModel):
    text: str
    instruction: str
    role: str
    company: str

def _safe_json_extract(text: str) -> dict:
    import re
    text = re.sub(r"```(?:json)?", "", text).strip()
    try:
        return json.loads(text)
    except:
        return None

@router.post("/cover-letter")
@limiter.limit("3/minute")
async def generate_cover_letter(
    request: Request,
    resume_text: str = Form(...),
    role: str = Form(...),
    company: str = Form(...)
):
    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Resume text is required")
    prompt = f"Generate a cover letter for {role} at {company} based on: {resume_text[:2000]}"
    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        return {"status": "success", "cover_letter": text.strip()}
    except Exception as e:
        # No fabricated success: surface an honest error the frontend can handle.
        logger.error(f"Cover letter generation failed: {e}")
        raise HTTPException(
            status_code=503,
            detail="Couldn't generate the cover letter right now (the AI service is unavailable). Please try again.",
        )

@router.post("/cover-letter/stream")
@limiter.limit("5/minute")
async def stream_cover_letter(
    request: Request,
    resume_text: str = Form(...),
    role: str = Form(...),
    company: str = Form(...),
    tone: str = Form("Professional")
):
    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Resume text is required")

    prompt = f"""
    You are an elite executive career coach and professional copywriter.
    Write a compelling, modern, and highly persuasive cover letter.
    
    Target Role: {role}
    Target Company: {company}
    Tone: {tone}
    
    Resume Context:
    {resume_text[:3000]}
    
    Rules:
    1. Keep it to 3-4 highly impactful paragraphs.
    2. Focus on specific value the candidate brings to {company} using their exact resume experience.
    3. Do NOT use generic placeholder addresses (like [Your Address]). Start straight with "Dear Hiring Manager,".
    4. End with a confident, strong call to action.
    5. Return ONLY the cover letter text. No preamble, no markdown fences.
    """

    async def event_generator():
        try:
            accumulated = ""
            async for chunk in llm_gateway.generate_stream(prompt=prompt, temperature=0.75):
                accumulated += chunk
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
            
            # No fabricated ATS payload — the previous "ats_score" here was derived
            # from text length, not real analysis. The stream simply completes.
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            logger.error(f"Stream error: {e}")
            yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@router.post("/cover-letter/rewrite")
@limiter.limit("10/minute")
async def rewrite_cover_letter(
    request: Request,
    payload: RewriteRequest
):
    prompt = f"""
    Rewrite the following cover letter segment according to this instruction: "{payload.instruction}"
    
    Context: Applying for {payload.role} at {payload.company}.
    
    Segment to rewrite:
    {payload.text}
    
    Rules:
    1. Return ONLY the rewritten text.
    2. Maintain the surrounding context flow.
    3. No preamble or markdown blocks.
    """

    async def event_generator():
        try:
            async for chunk in llm_gateway.generate_stream(prompt=prompt, temperature=0.7):
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
