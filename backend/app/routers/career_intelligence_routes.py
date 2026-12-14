# backend/app/routers/career_intelligence_routes.py
import json
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, Request
from app.limiter_config import limiter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import get_current_user
from app.services.llm_gateway import llm_gateway
from app.services.opportunity_intelligence import build_opportunity_insight_prompt
from app.services.career_trajectory import build_career_trajectory_prompt
from app.services.recruiter_simulator import build_recruiter_simulation_prompt
from app.db.models import AnalysisHistory, IntelligenceMetadata, CandidateProfile, CareerMemory

logger = logging.getLogger("neurahire.career_intelligence")

from app.utils.credit_gate import (
    GATE_OPPORTUNITY_INSIGHT,
    GATE_CAREER_TRAJECTORY,
    GATE_RECRUITER_SIM,
    FEATURE_RECRUITER_SIM,
)

router = APIRouter(prefix="/career-intelligence", tags=["Career Intelligence"])

class OpportunityContext(BaseModel):
    title: str
    company: str
    required_skills: List[str]

class InsightRequest(BaseModel):
    opportunity: OpportunityContext

class AskRequest(BaseModel):
    opportunity: OpportunityContext
    question: str
    match_score: Optional[int] = None  # None when the job lists no skills to compare

@router.post("/opportunity-insight")
@limiter.limit("10/minute")
async def generate_opportunity_insight(
    request: Request,
    req: InsightRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Streams AI-generated opportunity intelligence (readiness, reasoning, skills)
    progressively back to the client, utilizing candidate profile context.
    """
    user_id = current_user.id

    # Credit gate
    GATE_OPPORTUNITY_INSIGHT.check(current_user, db)

    # 1. Fetch Candidate Profile for deep context
    candidate_profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    candidate_bio = candidate_profile.bio if candidate_profile and candidate_profile.bio else ""
    candidate_level = "Mid-Level" # default or extract from profile if we add it
    
    # 2. Fetch latest parsed skills
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    candidate_skills = []
    candidate_role = "Candidate"
    
    if latest_analysis:
        metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == latest_analysis.id).first()
        if metadata and metadata.insights:
            candidate_skills = metadata.insights.get("matched_skills", [])
        if hasattr(latest_analysis, "target_role") and latest_analysis.target_role:
            candidate_role = latest_analysis.target_role
            
    # 3. Update Memory Layer (Track viewed opportunities)
    memory = db.query(CareerMemory).filter(CareerMemory.user_id == user_id).first()
    if not memory:
        memory = CareerMemory(user_id=user_id, target_roles_history=[])
        db.add(memory)
    
    # Simple deduplication tracking for memory
    viewed_role = f"{req.opportunity.title} at {req.opportunity.company}"
    if memory.target_roles_history is None:
        memory.target_roles_history = []
    
    roles_history = list(memory.target_roles_history)
    if viewed_role not in roles_history:
        roles_history.append(viewed_role)
        # Keep only last 20
        roles_history = roles_history[-20:]
        memory.target_roles_history = roles_history
        db.commit()

    prompt = build_opportunity_insight_prompt(
        opportunity=req.opportunity.model_dump(),
        candidate_skills=candidate_skills,
        candidate_role=candidate_role,
        candidate_level=candidate_level,
        candidate_bio=candidate_bio
    )

    async def event_generator():
        def sse(payload):
            return f"data: {json.dumps(payload)}\n\n"

        accumulated_text = ""
        try:
            async for chunk in llm_gateway.generate_stream(prompt=prompt, temperature=0.7):
                if not chunk:
                    continue
                accumulated_text += chunk
                yield sse({"chunk": chunk, "done": False})
            
            try:
                clean = accumulated_text.strip()
                if clean.startswith("```json"): clean = clean[7:]
                if clean.startswith("```"): clean = clean[3:]
                if clean.endswith("```"): clean = clean[:-3]
                
                final_obj = json.loads(clean.strip())
                yield sse({"result": final_obj, "done": True})
            except Exception as e:
                logger.error(f"Failed to parse final AI output: {e}")
                yield sse({"error": "Failed to structure intelligence.", "done": True})

        except Exception as e:
            logger.error(f"Error in stream: {e}")
            yield sse({"error": str(e), "done": True})

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.post("/career-trajectory")
@limiter.limit("5/minute")
async def generate_career_trajectory(
    request: Request,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Streams AI-predicted career trajectories based on candidate skills.
    """
    user_id = current_user.id

    # Credit gate
    GATE_CAREER_TRAJECTORY.check(current_user, db)

    candidate_profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    candidate_bio = candidate_profile.bio if candidate_profile and candidate_profile.bio else ""
    candidate_level = "Mid-Level"
    
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    candidate_skills = []
    candidate_role = "Candidate"
    
    if latest_analysis:
        metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == latest_analysis.id).first()
        if metadata and metadata.insights:
            candidate_skills = metadata.insights.get("matched_skills", [])
        if hasattr(latest_analysis, "target_role") and latest_analysis.target_role:
            candidate_role = latest_analysis.target_role

    prompt = build_career_trajectory_prompt(
        candidate_skills=candidate_skills,
        candidate_role=candidate_role,
        candidate_level=candidate_level,
        candidate_bio=candidate_bio
    )

    async def event_generator():
        def sse(payload):
            return f"data: {json.dumps(payload)}\n\n"

        accumulated_text = ""
        try:
            async for chunk in llm_gateway.generate_stream(prompt=prompt, temperature=0.7):
                if not chunk:
                    continue
                accumulated_text += chunk
                yield sse({"chunk": chunk, "done": False})
            
            try:
                clean = accumulated_text.strip()
                if clean.startswith("```json"): clean = clean[7:]
                if clean.startswith("```"): clean = clean[3:]
                if clean.endswith("```"): clean = clean[:-3]
                
                final_obj = json.loads(clean.strip())
                yield sse({"result": final_obj, "done": True})
            except Exception as e:
                logger.error(f"Failed to parse trajectory output: {e}")
                yield sse({"error": "Failed to structure trajectory intelligence.", "done": True})

        except Exception as e:
            logger.error(f"Error in stream: {e}")
            yield sse({"error": str(e), "done": True})

    return StreamingResponse(event_generator(), media_type="text/event-stream")


class RecruiterSimRequest(BaseModel):
    resume_text: str
    target_role: str
    persona: str = "startup"

@router.post("/recruiter-simulation")
@limiter.limit("10/minute")
async def generate_recruiter_simulation(
    request: Request,
    req: RecruiterSimRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Streams a simulated recruiter POV analysis of the resume.
    """
    # Feature gate: recruiter simulation requires Pro or higher
    FEATURE_RECRUITER_SIM.check(current_user)
    # Credit gate
    GATE_RECRUITER_SIM.check(current_user, db)

    prompt = build_recruiter_simulation_prompt(
        resume_text=req.resume_text,
        target_role=req.target_role,
        persona=req.persona.lower()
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
                clean = accumulated_text.strip()
                if clean.startswith("```json"): clean = clean[7:]
                if clean.startswith("```"): clean = clean[3:]
                if clean.endswith("```"): clean = clean[:-3]
                
                final_obj = json.loads(clean.strip())
                yield sse({"result": final_obj, "done": True})
            except Exception as e:
                logger.error(f"Failed to parse recruiter simulation output: {e}")
                yield sse({"error": "Failed to structure simulation.", "done": True})

        except Exception as e:
            logger.error(f"Error in stream: {e}")
            yield sse({"error": str(e), "done": True})

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.post("/ask")
@limiter.limit("20/minute")
async def ask_career_intelligence(
    request: Request,
    req: AskRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Streams a conversational response to a user's question about an opportunity.
    """
    user_id = current_user.id
    candidate_profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    candidate_bio = candidate_profile.bio if candidate_profile and candidate_profile.bio else ""
    
    latest_analysis = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
    candidate_skills = []
    
    if latest_analysis:
        metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == latest_analysis.id).first()
        if metadata and metadata.insights:
            candidate_skills = metadata.insights.get("matched_skills", [])

    # Record question in memory for future personalization
    memory = db.query(CareerMemory).filter(CareerMemory.user_id == user_id).first()
    if memory:
        # Simplistic tracking for Phase 2.5
        history = memory.career_readiness_history or []
        # Not fully storing full dialog to save space, just tracking engagement
        history.append({"question": req.question, "role": req.opportunity.title})
        memory.career_readiness_history = history[-10:]
        db.commit()

    system_instruction = "You are an elite AI Career Strategist advising a candidate. Be concise, strategic, and highly contextual to their skills."
    
    prompt = f"""
Candidate Context:
- Skills: {', '.join(candidate_skills) if candidate_skills else 'None parsed'}
- Bio/Background: {candidate_bio}
- Current Match Score for this role: {f'{req.match_score}%' if req.match_score is not None else 'unknown (the listing names no skills to compare)'}

Opportunity:
- Role: {req.opportunity.title} at {req.opportunity.company}
- Required Skills: {', '.join(req.opportunity.required_skills)}

Candidate asks: "{req.question}"

INSTRUCTIONS:
Respond directly to the candidate in a professional, recruiter-grade tone. Keep it under 3-4 sentences. Do NOT hallucinate fake statistics. Be actionable.
"""

    async def event_generator():
        def sse(payload):
            return f"data: {json.dumps(payload)}\n\n"

        accumulated_text = ""
        try:
            async for chunk in llm_gateway.generate_stream(
                prompt=prompt, 
                system_instruction=system_instruction, 
                temperature=0.7
            ):
                if not chunk:
                    continue
                accumulated_text += chunk
                yield sse({"chunk": chunk, "done": False})
            
            yield sse({"result": accumulated_text.strip(), "done": True})

        except Exception as e:
            logger.error(f"Error in ask stream: {e}")
            yield sse({"error": str(e), "done": True})

    return StreamingResponse(event_generator(), media_type="text/event-stream")
