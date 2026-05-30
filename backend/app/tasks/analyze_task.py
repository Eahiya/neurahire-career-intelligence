# backend/app/tasks/analyze_task.py
from celery import Celery
from app.services.resume_scoring import resume_scoring_pipeline
from app.services.cache_manager import get_cached_analysis, set_cached_analysis

celery_app = Celery("analyze_task", broker="redis://localhost:6379/0")

@celery_app.task(name="analyze.resume")
def analyze_resume_task(resume_text: str, job_text: str):
    """Performs heavy AI processing asynchronously."""
    cached = get_cached_analysis(resume_text, job_text)
    if cached:
        return cached

    result = resume_scoring_pipeline(resume_text, job_text)
    set_cached_analysis(resume_text, job_text, result)
    return result
