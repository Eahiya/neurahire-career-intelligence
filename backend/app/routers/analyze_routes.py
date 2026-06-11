# backend/app/routers/analyze_routes.py
import os, tempfile, hashlib, logging
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, Depends, Header, HTTPException, Request, BackgroundTasks
from sqlalchemy.orm import Session
from app.services.llm_gateway import llm_gateway
gemini_model = None

from app.database import get_db, User, UsageRateLimit
from app.auth import decode_access_token, get_current_user
from app.db.models import AnalysisHistory
from app.config import settings
from app.limiter_config import limiter
from app.services.resume_scoring import resume_scoring_pipeline, async_resume_scoring_pipeline
from app.services.intelligence_bridge import get_experimental_semantic_score_safe
from app.services.resume_parser import extract_text_from_pdf
from app.services.role_recommender import recommend_roles
from app.services.recruiter_pov import recruiter_scan
from app.services.recruiter_rejection import recruiter_rejection_analysis
from app.services.role_mismatch import role_mismatch_analysis
from app.services.resume_risk import resume_risk_score
from app.services.performance_monitor import start_transaction, end_transaction, set_transaction_metadata, get_stage_durations
from app.services.logger_service import log_event
from app.utils.credit_gate import GATE_RESUME_SCAN, GATE_RESUME_TEXT
from pydantic import BaseModel

logger = logging.getLogger("neurahire.analyze")

router = APIRouter(tags=["Analysis"])

class AnalyzeTextRequest(BaseModel):
    text: str
    job_description: str = ""

# Centralized LLM Gateway active

@router.post("/analyze_v2")
@limiter.limit("5/minute")
async def analyze_v2(
    request: Request,
    background_tasks: BackgroundTasks,
    resume: UploadFile = File(...),
    job_description: str = Form(""),
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    user = None
    tmp_path = None

    try:
        start_transaction(resume_id=resume.filename)
        # -------- Optional Auth --------
        if authorization and authorization.lower().startswith("bearer "):
            token = authorization.split(" ", 1)[1]
            payload = decode_access_token(token)
            if payload and payload.get("sub"):
                user = db.query(User).filter(User.id == int(payload["sub"])).first()

        log_event(
            event_type="analysis_started",
            message=f"Resume analysis started for file: {resume.filename}",
            route="/analyze_v2",
            resume_id=resume.filename,
            user_id=str(user.id) if user else None,
        )

        # -------- STRICT 3/MONTH LIMIT --------
        if user and user.email == "eahiyaazad@gmail.com":
            pass  # Admin bypass
        else:
            client_ip = request.client.host if request.client else "unknown"
            current_month = datetime.now(timezone.utc).strftime("%Y-%m")
            
            # Find record for user or IP
            limit_record = None
            if user:
                limit_record = db.query(UsageRateLimit).filter_by(user_id=user.id, month_year=current_month).first()
            else:
                limit_record = db.query(UsageRateLimit).filter_by(ip_address=client_ip, month_year=current_month, user_id=None).first()
                
            if limit_record and limit_record.count >= 3:
                raise HTTPException(
                    status_code=429,
                    detail="You have reached your monthly limit of 3 free resume analyses. Please try again next month."
                )
            
            # Increment usage
            if not limit_record:
                limit_record = UsageRateLimit(
                    ip_address=client_ip if not user else None,
                    user_id=user.id if user else None,
                    month_year=current_month,
                    count=1
                )
                db.add(limit_record)
            else:
                limit_record.count += 1
            db.commit()

        # -------- Credit Gate (authenticated users) --------
        if user:
            GATE_RESUME_SCAN.check(user, db)

        # -------- Save temp resume --------
        suffix = os.path.splitext(resume.filename)[-1] or ".pdf"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(await resume.read())
            tmp_path = tmp.name

        resume_text = extract_text_from_pdf(tmp_path)

        if resume_text == "IMAGE_BASED_RESUME_WARNING":
            raise HTTPException(
                status_code=400,
                detail="IMAGE_BASED_RESUME_WARNING"
            )

        if not resume_text or len(resume_text.strip()) < 100:
            raise HTTPException(
                status_code=400,
                detail="Could not extract readable text from the uploaded PDF. Try another format."
            )

        log_event(
            event_type="usage_analytics",
            message=f"Resume uploaded: {resume.filename}",
            route="/analyze_v2",
            resume_id=resume.filename,
            user_id=str(user.id) if user else None,
        )

        # -------- Core Scoring --------
        results = await async_resume_scoring_pipeline(resume_text, job_description)
        recommended_roles, confidence_scores = recommend_roles(resume_text)
        
        role = results.get("detected_role", "unknown")
        confidence = results.get("role_evidence_explanation", {}).get("confidence", "unknown")
        set_transaction_metadata(role=role, confidence=confidence)

        # -------- Recruiter Rejection --------
        recruiter_rejection = recruiter_rejection_analysis(results)

        # -------- Role Mismatch Intelligence --------
        role_mismatch = role_mismatch_analysis(
            target_role=recommended_roles[0] if recommended_roles else "",
            matched_skills=results["matched_skills"],
            similarity_score=results["similarity_score"],
            ai_score=results["ai_score"],
        )

        # -------- Resume Risk Score --------
        resume_risk = resume_risk_score(
            ats_score=results["ats_score"],
            similarity_score=results["similarity_score"],
            ai_score=results["ai_score"],
            readability_score=results["readability_score"],
            missing_skills=results["missing_skills"],
            recruiter_rejection=recruiter_rejection,
        )

        # -------- Resume Version Intelligence --------
        resume_hash = None
        resume_version = None
        previous_score = None
        score_delta = None

        if user:
            resume_hash = hashlib.sha256(resume_text.encode("utf-8")).hexdigest()
            last = (
                db.query(AnalysisHistory)
                .filter(AnalysisHistory.user_id == user.id, AnalysisHistory.resume_hash == resume_hash)
                .order_by(AnalysisHistory.resume_version.desc())
                .first()
            )

            if last:
                resume_version = (last.resume_version or 0) + 1
                previous_score = last.final_score
                score_delta = round(results["final_score"] - (previous_score or 0), 2)
            else:
                resume_version = 1

        # -------- Centralized Gateway Feedback --------
        try:
            ai_feedback = await llm_gateway.generate(
                prompt=f"Give 3 concise resume improvement tips:\n{resume_text[:3000]}",
                temperature=0.7
            )
        except Exception:
            ai_feedback = "AI feedback unavailable."

        # -------- Save History --------
        analysis_id = None
        if user:
            history_entry = AnalysisHistory(
                user_id=user.id,
                resume_name=resume.filename,
                resume_hash=resume_hash,
                resume_version=resume_version,
                previous_score=previous_score,
                score_delta=score_delta,
                ats_score=results["ats_score"],
                similarity_score=results["similarity_score"],
                ai_score=results["ai_score"],
                readability_score=results["readability_score"],
                tone=results["tone_scores"],
                final_score=results["final_score"],
                recommended_roles=recommended_roles,
                confidence_scores=confidence_scores,
                created_at=datetime.now(timezone.utc),
            )
            db.add(history_entry)
            db.commit()
            db.refresh(history_entry)
            analysis_id = history_entry.id
            
            try:
                from app.services.career_streak_service import record_activity
                record_activity(user.id, "resume_upload", db)
            except Exception as e:
                logger.error(f"Failed to record streak activity for resume upload: {e}")

        # -------- Shadow Mode Intelligence (Telemetry Only) --------
        background_tasks.add_task(
            get_experimental_semantic_score_safe,
            resume_text,
            job_description,
            analysis_id=analysis_id
        )

        # -------- RESPONSE --------
        role = results.get("detected_role", "unknown")
        confidence = results.get("role_evidence_explanation", {}).get("confidence", "unknown")
        durations = get_stage_durations()
        total_pipeline_ms = durations.get("total_pipeline_ms", 0.0)

        log_event(
            event_type="analysis_completed",
            message=f"Resume analysis completed successfully for file: {resume.filename}",
            route="/analyze_v2",
            resume_id=resume.filename,
            user_id=str(user.id) if user else None,
            role=role,
            confidence=confidence,
            layout_score=results.get("overall_structure_score", 0.0),
            total_ms=total_pipeline_ms,
            stage_breakdown=durations,
            warning_count=len(results.get("resume_risk", {}).get("risk_factors", [])) if isinstance(results.get("resume_risk"), dict) else 0,
        )

        log_event(
            event_type="usage_analytics",
            message=f"Analysis completed: {resume.filename}",
            route="/analyze_v2",
            resume_id=resume.filename,
            user_id=str(user.id) if user else None,
            role=role,
        )

        return {
            "status": "success",
            "message": "✅ Career profile analyzed successfully",
            "data": results, # Keep results nested for backward compatibility if needed, but main.py returned flat.
            # wait, main.py returned:
            # return { "status": "success", **results, ... }
            # I'll stick to main.py's format.
            **results,
            "recommended_roles": recommended_roles,
            "analysis_id": analysis_id,
            "confidence_scores": confidence_scores,
            "ai_feedback": ai_feedback,
            "resume_version": resume_version,
            "previous_score": previous_score,
            "score_delta": score_delta,
            "recruiter_rejection": recruiter_rejection,
            "role_mismatch": role_mismatch,
            "resume_risk": resume_risk,
        }

    except Exception as ex:
        # Log failure
        import logging
        log_event(
            event_type="analysis_failed",
            message=f"Analysis failed: {str(ex)}",
            route="/analyze_v2",
            resume_id=resume.filename,
            user_id=str(user.id) if user else None,
            failure_reason=str(ex),
            level=logging.ERROR
        )
        raise ex
    finally:
        end_transaction()
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)

@router.post("/recruiter-pov")
async def recruiter_pov(resume: UploadFile = File(...)):
    tmp_path = None
    try:
        suffix = os.path.splitext(resume.filename)[-1] or ".pdf"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(await resume.read())
            tmp_path = tmp.name

        text = extract_text_from_pdf(tmp_path)
        return {
            "status": "success",
            "recruiter_pov": recruiter_scan(text),
        }
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)

@router.post("/analyze-text")
@limiter.limit("20/minute")
async def analyze_raw_text(
    request: Request,
    payload: AnalyzeTextRequest,
    current_user=Depends(get_current_user)
):
    """
    ✅ Accepts raw text (bypassing PDF parsing) for the Live Resume Studio features.
    ✅ Instantly scores grammar, ATS compatibility, and keyword matching.
    Requires authentication.
    """
    try:
        raw_text = payload.text.strip()
        job_desc = payload.job_description.strip()

        if not raw_text or len(raw_text) < 50:
             raise HTTPException(
                status_code=400,
                detail="Not enough content to analyze. Please provide more text."
            )
            
        # Run unified scoring pipeline directly
        results = await async_resume_scoring_pipeline(raw_text, job_desc)

        return {
            "message": "✅ Text analyzed successfully",
            "data": results,
            "meta": {
                "job_description_provided": bool(job_desc),
                "engine": "NeuraHire-Live-v1",
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Live text analysis failed: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Live text analysis failed: {str(e)}")


@router.post("/analyze-text-studio")
@limiter.limit("30/minute")
async def analyze_raw_text_studio(request: Request, payload: AnalyzeTextRequest):
    """
    ✅ Public version of analyze-text for the ResumeStudio live ATS panel.
    No authentication required — intentionally limited to scoring only.
    """
    try:
        raw_text = payload.text.strip()
        job_desc = payload.job_description.strip()

        if not raw_text or len(raw_text) < 50:
            raise HTTPException(
                status_code=400,
                detail="Not enough content to analyze."
            )

        results = await async_resume_scoring_pipeline(raw_text, job_desc)
        return {
            "message": "✅ Studio analysis complete",
            "data": results,
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Studio text analysis failed: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Studio text analysis failed: {str(e)}")
