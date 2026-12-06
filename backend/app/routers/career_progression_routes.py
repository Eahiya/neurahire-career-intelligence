# backend/app/routers/career_progression_routes.py
import json
import logging
import re
from fastapi import APIRouter, Depends, HTTPException, Request
from app.limiter_config import limiter
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import get_current_user
from app.services.llm_gateway import llm_gateway
from app.services.career_progression import build_career_missions_prompt, build_weekly_report_prompt, build_twin_prompt, build_constellation_prompt
from app.db.models import AnalysisHistory, IntelligenceMetadata, CandidateProfile

logger = logging.getLogger("neurahire.career_progression")


def _extract_json(text: str) -> dict:
    """Robustly pull a JSON object out of an LLM response — handles <think>
    reasoning blocks, ```json fences, and surrounding prose/preamble."""
    if not text:
        raise ValueError("Empty text for JSON extraction")
    
    text = re.sub(r"<think>.*?</think>", "", str(text), flags=re.DOTALL).strip()
    
    # 1. Try markdown blocks first
    md = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, flags=re.DOTALL)
    if md:
        try:
            candidate = md.group(1)
            candidate = re.sub(r",\s*}", "}", candidate)
            candidate = re.sub(r",\s*]", "]", candidate)
            return json.loads(candidate)
        except Exception:
            pass

    # 2. Balanced brace extraction (handles conversational text with stray braces)
    stack = []
    start_idx = -1
    for i, char in enumerate(text):
        if char == '{':
            if len(stack) == 0:
                start_idx = i
            stack.append('{')
        elif char == '}':
            if len(stack) > 0:
                stack.pop()
                if len(stack) == 0 and start_idx != -1:
                    end_idx = i
                    candidate = text[start_idx:end_idx+1]
                    candidate = re.sub(r",\s*}", "}", candidate)
                    candidate = re.sub(r",\s*]", "]", candidate)
                    try:
                        return json.loads(candidate)
                    except Exception:
                        pass
                        
    # 3. Fallback to basic extraction
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end != -1:
        candidate = text[start:end + 1]
        candidate = re.sub(r",\s*}", "}", candidate)
        candidate = re.sub(r",\s*]", "]", candidate)
        return json.loads(candidate)
        
    raise ValueError("Could not find valid JSON object in text.")

router = APIRouter(prefix="/career-progression", tags=["Career Progression"])

@router.get("/health")
async def get_career_health(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Computes a composite heuristic Career Health Score out of 100.
    40% ATS, 30% Profile Completeness, 30% Skill Market Relevance (approximated)
    """
    user_id = current_user.id

    # 1. ATS Score. Without a checked resume there is nothing to score: say so
    # instead of inventing a baseline.
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    if latest_analysis is None or latest_analysis.ats_score is None:
        return {"health_score": None, "breakdown": None, "needs_analysis": True}
    ats_score = latest_analysis.ats_score

    # 2. Profile Completeness
    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    completeness = 0
    if profile:
        if profile.bio: completeness += 20
        if profile.career_interests: completeness += 30
        if profile.target_roles: completeness += 25
        if profile.skills_summary: completeness += 25
        
    # 3. Market Skill Relevancy (Approximation using metadata insights)
    market_score = 60
    if latest_analysis:
        metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == latest_analysis.id).first()
        if metadata and metadata.insights and metadata.insights.get("matched_skills"):
            matched_count = len(metadata.insights.get("matched_skills"))
            if matched_count > 10: market_score = 95
            elif matched_count > 5: market_score = 80
            elif matched_count > 0: market_score = 70
            
    composite = int((ats_score * 0.4) + (completeness * 0.3) + (market_score * 0.3))
    
    return {
        "health_score": min(composite, 100),
        "needs_analysis": False,
        "breakdown": {
            "ats": ats_score,
            "completeness": completeness,
            "market_relevance": market_score
        }
    }


@router.post("/missions")
@limiter.limit("5/minute")
async def generate_career_missions(
    request: Request,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Streams AI-generated personalized career missions.
    """
    user_id = current_user.id
    
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    candidate_skills = []
    candidate_role = "Candidate"
    
    if latest_analysis:
        metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == latest_analysis.id).first()
        if metadata and metadata.insights:
            candidate_skills = metadata.insights.get("matched_skills", [])
        if hasattr(latest_analysis, "target_role") and latest_analysis.target_role:
            candidate_role = latest_analysis.target_role

    health_res = await get_career_health(db=db, current_user=current_user)
    health_score = health_res["health_score"]
    
    prompt = build_career_missions_prompt(
        candidate_skills=candidate_skills,
        candidate_role=candidate_role,
        health_score=health_score,
        recent_weaknesses=_missing_skills(latest_analysis),
    )

    async def event_generator():
        def sse(payload):
            return f"data: {json.dumps(payload)}\n\n"

        accumulated_text = ""
        try:
            async for chunk in llm_gateway.generate_stream(prompt=prompt, temperature=0.7):
                if not chunk: continue
                accumulated_text += chunk
                yield sse({"chunk": chunk, "done": False})
            
            try:
                final_obj = _extract_json(accumulated_text)
                yield sse({"result": final_obj, "done": True})
            except Exception as e:
                logger.error(f"Failed to parse missions final output: {e}\nRaw: {accumulated_text[:500]}")
                yield sse({"error": "Failed to structure missions.", "done": True})

        except Exception as e:
            logger.error(f"Error in missions stream: {e}")
            yield sse({"error": str(e), "done": True})

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.post("/weekly-report")
@limiter.limit("5/minute")
async def generate_weekly_report(
    request: Request,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Streams a concise, AI-generated weekly progression report.
    """
    user_id = current_user.id
    
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    candidate_role = "Candidate"
    
    if latest_analysis and hasattr(latest_analysis, "target_role") and latest_analysis.target_role:
        candidate_role = latest_analysis.target_role

    health_res = await get_career_health(db=db, current_user=current_user)
    health_score = health_res["health_score"]
    
    recent_scores = (
        db.query(AnalysisHistory.ats_score)
        .filter(AnalysisHistory.user_id == user_id, AnalysisHistory.ats_score.isnot(None))
        .order_by(AnalysisHistory.created_at.desc())
        .limit(6)
        .all()
    )
    ats_history = [row[0] for row in reversed(recent_scores)]

    prompt = build_weekly_report_prompt(
        candidate_role=candidate_role,
        health_score=health_score,
        ats_history=ats_history,
    )

    async def event_generator():
        def sse(payload):
            return f"data: {json.dumps(payload)}\n\n"

        accumulated_text = ""
        try:
            async for chunk in llm_gateway.generate_stream(prompt=prompt, temperature=0.7):
                if not chunk: continue
                accumulated_text += chunk
                yield sse({"chunk": chunk, "done": False})
            
            try:
                final_obj = _extract_json(accumulated_text)
                yield sse({"result": final_obj, "done": True})
            except Exception as e:
                logger.error(f"Failed to parse weekly report output: {e}\nRaw: {accumulated_text[:500]}")
                yield sse({"error": "Failed to structure weekly report.", "done": True})

        except Exception as e:
            logger.error(f"Error in weekly report stream: {e}")
            yield sse({"error": str(e), "done": True})

    return StreamingResponse(event_generator(), media_type="text/event-stream")

def _missing_skills(analysis) -> list:
    """Skills the latest check found missing, as stored on the analysis row."""
    raw = getattr(analysis, "missing_skills", None) if analysis else None
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except ValueError:
            return []
    if not isinstance(raw, list):
        return []
    return [f"Resume does not show {s}" for s in raw if isinstance(s, str) and s.strip()][:8]


_STAT_PATTERN = re.compile(r"\d\s*%|[$€£]\s*\d|\b\d[\d,]*\s+(?:people|professionals|candidates|twins|users)\b", re.I)


def _clean_path(raw: dict, candidate_role: str, target_role: str) -> dict:
    """Keep only short text suggestions; drop anything that reads as a statistic."""
    def texts(value, limit):
        items = value if isinstance(value, list) else []
        out = [str(v).strip() for v in items if isinstance(v, (str, int, float)) and str(v).strip()]
        return [t[:200] for t in out if not _STAT_PATTERN.search(t)][:limit]

    skills = texts(raw.get("skills"), 3)
    steps = texts(raw.get("steps"), 2)
    if not skills and not steps:
        raise ValueError("No usable suggestions in the model reply")
    return {
        "needs_analysis": False,
        "baseRole": candidate_role,
        "targetRole": target_role or f"Senior {candidate_role}",
        "skills": skills,
        "steps": steps,
    }


@router.get("/twin")
@limiter.limit("10/minute")
async def get_career_twin(
    request: Request,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Suggests skills and steps toward the user's next role. These are AI
    suggestions, not statistics about other people.
    """
    user_id = current_user.id
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    if latest_analysis is None:
        return {"needs_analysis": True}

    candidate_role = "Professional"
    target_role = ""
    candidate_skills = []
    
    if latest_analysis:
        if hasattr(latest_analysis, "target_role") and latest_analysis.target_role:
            candidate_role = latest_analysis.target_role
        metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == latest_analysis.id).first()
        if metadata and metadata.insights:
            candidate_skills = metadata.insights.get("matched_skills", [])
            
    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    if profile and profile.target_roles:
        target_role = profile.target_roles[0] if isinstance(profile.target_roles, list) else profile.target_roles

    prompt = build_twin_prompt(
        candidate_role=candidate_role,
        candidate_skills=candidate_skills,
        target_role=target_role
    )
    
    try:
        response_text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        return _clean_path(_extract_json(response_text), candidate_role, target_role)
    except Exception as e:
        # No fabricated statistics: surface an honest error instead of fake data.
        logger.error(f"Error generating twin: {e}")
        raise HTTPException(
            status_code=503,
            detail="Couldn't generate suggestions for your next role right now. Please try again.",
        )

@router.get("/constellation")
@limiter.limit("10/minute")
async def get_career_constellation(
    request: Request,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Generates a career constellation graph of current and missing skills.
    """
    user_id = current_user.id
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    
    candidate_role = "Professional"
    target_role = ""
    candidate_skills = []
    
    if latest_analysis:
        if hasattr(latest_analysis, "target_role") and latest_analysis.target_role:
            candidate_role = latest_analysis.target_role
        metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == latest_analysis.id).first()
        if metadata and metadata.insights:
            candidate_skills = metadata.insights.get("matched_skills", [])
            
    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    if profile and profile.target_roles:
        target_role = profile.target_roles[0] if isinstance(profile.target_roles, list) else profile.target_roles

    prompt = build_constellation_prompt(
        candidate_role=candidate_role,
        candidate_skills=candidate_skills,
        target_role=target_role
    )
    
    try:
        response_text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        return _extract_json(response_text)
    except Exception as e:
        # No fabricated skill graph: surface an honest error instead of a canned map.
        logger.error(f"Error generating constellation: {e}")
        raise HTTPException(
            status_code=503,
            detail="Couldn't generate your skill constellation right now. Please try again.",
        )
