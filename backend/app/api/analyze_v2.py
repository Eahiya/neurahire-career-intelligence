# backend/app/api/analyze_v2.py
from fastapi import APIRouter, UploadFile, Form, HTTPException
from services.resume_parser import extract_text_from_pdf
from services.ats_score import calculate_ats_score

router = APIRouter()

@router.post("/analyze_v2")
async def analyze_v2(
    resume: UploadFile,
    job_description: str = Form(""),
):
    """
    Analyze the resume against a job description and return ATS score.
    """
    try:
        # Extract text from PDF
        resume_text = await resume.read()
        resume_text = extract_text_from_pdf(resume_text)

        # Compute ATS score
        ats_score = calculate_ats_score(resume_text, job_description)

        return {
            "status": "success",
            "ats_score": ats_score,
            "message": "Resume analysis completed successfully."
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
