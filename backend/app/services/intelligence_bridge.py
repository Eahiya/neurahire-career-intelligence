# backend/app/services/intelligence_bridge.py
import logging
import asyncio
import time
from app.experimental.semantic_matcher import calculate_experimental_semantic_score
from app.database import SessionLocal
from app.db.models import IntelligenceMetadata
from app.services.performance_monitor import monitor_stage
from app.services.logger_service import log_event

logger = logging.getLogger("neurahire.intelligence")

async def get_experimental_semantic_score_safe(resume_text: str, job_description: str, analysis_id: int = None):
    """
    Shadow-mode wrapper for experimental semantic intelligence.
    Includes exponential backoff retry logic, timeout protection, and sidecar persistence.
    """
    if not resume_text or not job_description:
        return None

    max_retries = 2
    retry_delay = 1.0 # Initial delay in seconds
    start_time = time.time()
    
    score = None
    failure_reason = None
    insights = None

    for attempt in range(max_retries + 1):
        try:
            with monitor_stage("semantic_ms"):
                result = await asyncio.wait_for(
                    calculate_experimental_semantic_score(resume_text, job_description),
                    timeout=5.0
                )
            score = result.get("semantic_match_score")
            
            if score is not None:
                # Capture granular insights
                insights = {
                    "strengths": result.get("strengths", []),
                    "gaps": result.get("missing_skills", []),
                    "role_fit": result.get("role_fit", "Under Review"),
                    "reasoning": result.get(
                        "reasoning",
                        "Score combines role-relevant skills, project evidence, and certifications."
                    ),
                    "score_breakdown": result.get("score_breakdown", {}),
                    "matched_skills": result.get("matched_skills", []),
                }
                if attempt > 0:
                    logger.info(f"Experimental intelligence recovered on attempt {attempt}")
                break # Success
            
            raise ValueError("Empty intelligence result")

        except (asyncio.TimeoutError, Exception) as e:
            failure_reason = str(e)
            if attempt < max_retries:
                backoff = retry_delay * (2 ** (attempt))
                logger.warning(f"Shadow Mode Intelligence retry {attempt + 1}/{max_retries} in {backoff}s. Error: {str(e)}")
                await asyncio.sleep(backoff)
            else:
                logger.error(f"Shadow Mode Intelligence failed after {max_retries} retries: {str(e)}")
                log_event(
                    event_type="semantic_failed",
                    message=f"Shadow Mode Intelligence failed after {max_retries} retries: {str(e)}",
                    analysis_id=str(analysis_id) if analysis_id else None,
                    failure_reason=str(e),
                    level=40
                )

    latency_ms = int((time.time() - start_time) * 1000)

    # -------- Persistence Phase (Sidecar) --------
    if analysis_id:
        try:
            with SessionLocal() as db:
                metadata = IntelligenceMetadata(
                    analysis_id=analysis_id,
                    semantic_score=score,
                    latency_ms=latency_ms,
                    failure_reason=failure_reason if score is None else None,
                    insights=insights
                )
                db.add(metadata)
                db.commit()
                logger.info(f"Intelligence telemetry persisted for analysis {analysis_id}")
        except Exception as db_err:
            logger.error(f"Failed to persist intelligence telemetry: {str(db_err)}")

    return score
