# backend/app/routers/career_progression_routes.py
import json
import logging
import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import get_current_user
from app.services.llm_gateway import llm_gateway
from app.services.career_progression import build_career_missions_prompt, build_weekly_report_prompt
from app.db.models import AnalysisHistory, IntelligenceMetadata, CandidateProfile, CareerMemory

logger = logging.getLogger("neurahire.career_progression")


def _extract_json(text: str) -> dict:
    """Robustly pull a JSON object out of an LLM response — handles <think>
    reasoning blocks, ```json fences, and surrounding prose/preamble."""
    if not text:
        raise ValueError("Empty text for JSON extraction")
    text = re.sub(r"<think>.*?</think>", "", str(text), flags=re.DOTALL).strip()
    md = re.search(r"```(?:json)?(.*?)```", text, flags=re.DOTALL)
    candidate = md.group(1).strip() if md else text
    start, end = candidate.find("{"), candidate.rfind("}")
    if start != -1 and end != -1:
        candidate = candidate[start:end + 1]
    candidate = re.sub(r",\s*}", "}", candidate)
    candidate = re.sub(r",\s*]", "]", candidate)
    return json.loads(candidate)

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
    
    # 1. ATS Score
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    ats_score = latest_analysis.ats_score if latest_analysis and latest_analysis.ats_score else 50
    
    # 2. Profile Completeness
    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    completeness = 0
    if profile:
        if profile.bio: completeness += 20
        if profile.career_interests: completeness += 30
        if profile.target_roles: completeness += 25
        if profile.skills_summary: completeness += 25
    else:
        completeness = 40 # Default baseline
        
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
        "breakdown": {
            "ats": ats_score,
            "completeness": completeness,
            "market_relevance": market_score
        }
    }


@router.post("/missions")
async def generate_career_missions(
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
        recent_weaknesses=["Missing specific achievements", "Lacks quantifiable metrics"]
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
async def generate_weekly_report(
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
    
    # In a fully scaled system, unlocked roles would come from opportunity trackers.
    # We will pass a heuristic fallback.
    unlocked_roles = [candidate_role, f"Mid-Level {candidate_role}"]
    
    prompt = build_weekly_report_prompt(
        candidate_role=candidate_role,
        health_score=health_score,
        unlocked_roles=unlocked_roles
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
