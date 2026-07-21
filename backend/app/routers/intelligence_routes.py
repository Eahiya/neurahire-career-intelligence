# backend/app/routers/intelligence_routes.py
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.db.models import IntelligenceMetadata, AnalysisHistory
from app.auth import get_current_user

logger = logging.getLogger("neurahire.internal")

router = APIRouter(prefix="/internal/intelligence", tags=["Internal Intelligence"])

@router.get("/smart-match-preview/{analysis_id}")
async def get_smart_match_preview(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    INTERNAL ONLY: Preview the Smart Match intelligence for a specific analysis.
    This follows the Day 13 Explainability Rules.
    """
    # 1. Verification: Ensure user owns the analysis (or is admin)
    # For now, we just ensure it exists and belongs to the user
    analysis = db.query(AnalysisHistory).filter(AnalysisHistory.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    if analysis.user_id != current_user.id:
         raise HTTPException(status_code=403, detail="Not authorized to view this intelligence")

    # 2. Fetch Metadata
    metadata = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id == analysis_id).first()
    
    if not metadata:
        return {
            "status": "processing",
            "message": "Intelligence telemetry is still being generated or is unavailable for this record."
        }

    # 3. Apply Explainability Rules & Confidence Logic
    score = metadata.semantic_score
    insights = metadata.insights or {}
    
    # Simple confidence heuristic for beta
    confidence = "Low"
    if score is not None:
        if metadata.latency_ms < 2000:
            confidence = "High"
        else:
            confidence = "Medium"
            
    if metadata.failure_reason:
        confidence = "Low"

    return {
        "status": "success",
        "analysis_id": analysis_id,
        "smart_match_score": score,
        "confidence": confidence,
        "insights": {
            "strengths": insights.get("strengths", []),
            "missing_skills": insights.get("gaps", []),
            "role_fit": insights.get("role_fit", "Under Review"),
            "reasoning": insights.get("reasoning", "Deep conceptual alignment between resume and job description.")
        },
        "meta": {
            "latency_ms": metadata.latency_ms,
            "provider": metadata.embedding_provider,
            "failure_reason": metadata.failure_reason
        }
    }

from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class ResumeDataRequest(BaseModel):
    summary: str = ""
    experience: List[Dict[str, Any]] = []
    education: List[Dict[str, Any]] = []
    skills: List[str] = []
    projects: List[Dict[str, Any]] = []
    certifications: List[Dict[str, Any]] = []
    layout: List[str] = []

from app.services.llm_gateway import llm_gateway
import json

@router.post("/recruiter-critique")
async def get_recruiter_critique(
    resume: ResumeDataRequest
):
    """
    Simulate a 6-second recruiter skim using Claude 3 Haiku via OpenRouter.
    """
    
    prompt = f"""
You are an expert Senior IT Recruiter. You are performing a rapid "6-second skim" of a resume.
Analyze the following resume layout, density, and structure.

Resume Data:
{json.dumps(resume.dict(), indent=2)}

Output exactly valid JSON in this format:
{{
  "overall_score": 0-100,
  "hierarchy_score": 0-100,
  "brevity_score": 0-100,
  "insights": [
    {{
      "type": "positive" | "friction" | "hierarchy",
      "title": "Short title",
      "description": "Why it matters in a 6-second skim",
      "action": "Actionable advice (optional)"
    }}
  ]
}}

Rules:
- Give a low hierarchy_score if experience is missing.
- Give a low brevity_score if the summary is very long or there are too many bullets.
- Only return JSON, no markdown formatting.
    """
    
    try:
        response = await llm_gateway.generate(
            prompt=prompt,
            system_instruction="You are a JSON-only API that outputs strictly valid JSON.",
            temperature=0.2,
            model="anthropic/claude-3-haiku",
            use_cache=False
        )
        
        # More robust extraction finding the JSON object bounds
        text = response.strip()
        start_idx = text.find('{')
        end_idx = text.rfind('}')
        
        if start_idx != -1 and end_idx != -1:
            text = text[start_idx:end_idx + 1]
            
        return json.loads(text)
    except Exception as e:
        logger.error(f"Error in recruiter critique LLM call: {e}")
        # Fallback to deterministic basic response if LLM fails
        return {
            "overall_score": 50,
            "hierarchy_score": 50,
            "brevity_score": 50,
            "insights": [
                {
                    "type": "friction",
                    "title": "Analysis Unavailable",
                    "description": "The AI recruiter model is temporarily offline.",
                    "action": "Try again in a few moments."
                }
            ]
        }

from fastapi import UploadFile, File
from app.services.resume_parser import extract_text_from_pdf
import tempfile
import os

@router.post("/studio/import-resume")
async def studio_import_resume(file: UploadFile = File(...)):
    """
    Accepts a PDF, extracts text, and strictly maps it to the Studio JSON format.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    try:
        # 1. Save to temp file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        # 2. Extract text using PyMuPDF / PyPDF2
        raw_text = extract_text_from_pdf(tmp_path)
        os.unlink(tmp_path)

        if not raw_text or len(raw_text.strip()) < 15 or "IMAGE_BASED_RESUME_WARNING" in raw_text:
            raise HTTPException(status_code=400, detail="Could not extract text from this PDF. It might be an image-based scan.")

        # 3. LLM Parsing — Strict schema matching the canvas data model
        prompt = f"""
You are an expert resume parser. Extract ALL content from this resume text into the EXACT JSON schema below.
Preserve ALL original text verbatim. Do NOT paraphrase bullets. Do NOT omit any job, project, or certification.

EXACT SCHEMA (follow field names precisely):
{{
  "contact": {{
    "name": "Full Name",
    "tagline": "Job Title or Professional Tagline (e.g. Senior Engineer · San Francisco)",
    "email": "email@example.com",
    "phone": "+1 (555) 000-0000",
    "location": "City, Country",
    "linkedin": "linkedin.com/in/username",
    "website": "portfolio.com"
  }},
  "summary": "Full professional summary paragraph, verbatim from resume",
  "skills": [
    {{
      "id": "s1",
      "category": "Languages",
      "items": "Python, JavaScript, SQL"
    }},
    {{
      "id": "s2",
      "category": "Frameworks",
      "items": "React, FastAPI, Django"
    }}
  ],
  "experience": [
    {{
      "id": "e1",
      "title": "Job Title",
      "company": "Company Name",
      "duration": "Jan 2020 — Present",
      "location": "City, State or Remote",
      "bullets": [
        "Exact bullet point 1 verbatim from resume",
        "Exact bullet point 2 verbatim from resume"
      ]
    }}
  ],
  "education": [
    {{
      "id": "ed1",
      "institution": "University Name",
      "degree": "Bachelor of Science in Computer Science",
      "year": "2018 — 2022",
      "gpa": "3.9/4.0 or empty string"
    }}
  ],
  "projects": [
    {{
      "id": "p1",
      "name": "Project Name",
      "tech": "React, Node.js, PostgreSQL",
      "link": "github.com/user/project or empty string",
      "bullets": [
        "What the project does or achieved, verbatim"
      ]
    }}
  ],
  "certifications": [
    {{
      "id": "c1",
      "name": "Certification Name",
      "issuer": "Issuing Organization",
      "year": "2023"
    }}
  ]
}}

CRITICAL RULES:
1. For skills: group them into logical categories (Languages, Frameworks, Tools, Cloud, Databases, etc.). Each category is a separate object with a "category" label and "items" as a comma-separated string.
2. For experience bullets: preserve EVERY bullet exactly as written. Do NOT paraphrase. Do NOT merge bullets.
3. For projects: use "tech" (not "technologies"), and put the project description as a bullet in the "bullets" array.
4. For certifications: use "year" (not "date").
5. If a field doesn't exist in the resume, use an empty string "" or empty array [].
6. Extract ALL jobs, ALL projects, ALL certifications — do not truncate.
7. OUTPUT ONLY VALID JSON. No markdown code fences. No explanations.

RAW RESUME TEXT:
{raw_text}
        """

        response = await llm_gateway.generate(
            prompt=prompt,
            system_instruction="You are a precise JSON-only resume parser. Output only valid JSON matching the exact schema provided. No markdown, no explanations.",
            temperature=0.0,
            model="anthropic/claude-3-haiku",
            use_cache=False
        )

        text = response.strip()
        # More robust extraction finding the JSON object bounds
        start_idx = text.find('{')
        end_idx = text.rfind('}')
        
        if start_idx != -1 and end_idx != -1:
            text = text[start_idx:end_idx + 1]
            
        parsed_json = json.loads(text)
        return parsed_json

    except Exception as e:
        import traceback
        logger.error(f"Error importing resume: {e}")
        try:
            with open("error_log.txt", "w", encoding="utf-8") as f:
                f.write(traceback.format_exc())
                f.write("\n\n" + (text if 'text' in locals() else "text variable not created"))
        except Exception:
            pass
        raise HTTPException(status_code=500, detail="Failed to parse resume.")
