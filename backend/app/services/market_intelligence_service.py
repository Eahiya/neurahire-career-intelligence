# backend/app/services/market_intelligence_service.py
from sqlalchemy.orm import Session
from app.db.models import AnalysisHistory, IntelligenceMetadata, CandidateProfile
import re

MARKET_DEMAND_DB = {
    "AI Engineer": {
        "trending_skills": ["Python", "LLMs", "Vector DB", "RAG", "PyTorch", "Transformers"],
        "emerging_technologies": ["LangChain", "LlamaIndex", "Fine-tuning", "vLLM", "DeepSeek"],
        "demand_signal": "Extremely High",
        "career_signal": "Demand for Data Analytics + AI skills rising rapidly in AI engineering tracks."
    },
    "Data Analyst": {
        "trending_skills": ["SQL", "Power BI", "Tableau", "Statistics", "Python", "Excel"],
        "emerging_technologies": ["dbt", "Snowflake", "BigQuery", "Looker", "AI Data Copilots"],
        "demand_signal": "Very High",
        "career_signal": "Demand for Data Analytics + AI skills rising rapidly, particularly SQL with LLM tools."
    },
    "Backend Developer": {
        "trending_skills": ["FastAPI", "Docker", "PostgreSQL", "Python", "Redis", "gRPC"],
        "emerging_technologies": ["Kubernetes", "Kafka", "Serverless", "GraphQL", "Supabase"],
        "demand_signal": "Stable High",
        "career_signal": "Async API frameworks like FastAPI and container orchestration are in critical demand."
    }
}

DEFAULT_FALLBACK = {
    "trending_skills": ["Python", "SQL", "Docker", "FastAPI", "Cloud Infrastructure"],
    "emerging_technologies": ["AI Integrations", "Snowflake", "Kubernetes", "Vector Indexes"],
    "demand_signal": "Growing",
    "career_signal": "General demand for cloud-capable AI integrations and automation is rising across all developer tracks."
}

def resolve_target_demand(target_role: str) -> dict:
    """
    Matches the user target role against a CURATED (static, hand-maintained)
    market-demand snapshot — not a live market-data feed.
    """
    if not target_role:
        return DEFAULT_FALLBACK

    role_clean = target_role.lower()
    if "ai" in role_clean or "machine learning" in role_clean or "ml" in role_clean:
        return MARKET_DEMAND_DB["AI Engineer"]
    elif "data" in role_clean or "analytics" in role_clean or "analyst" in role_clean:
        return MARKET_DEMAND_DB["Data Analyst"]
    elif "backend" in role_clean or "engineer" in role_clean or "developer" in role_clean:
        return MARKET_DEMAND_DB["Backend Developer"]

    return DEFAULT_FALLBACK

def get_market_intelligence(user_id: int, db: Session) -> dict:
    """
    Compares the user's real profile skills against a curated market-demand
    snapshot. Skill matching, gaps, and the opportunity score are computed from
    real user data; the demand/trend labels are curated editorial content
    (disclosed via data_source below), not live market statistics.
    """
    # 1. Fetch user skills
    user_skills = set()
    histories = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).all()
    analysis_ids = [h.id for h in histories]
    
    if analysis_ids:
        intel_records = db.query(IntelligenceMetadata).filter(IntelligenceMetadata.analysis_id.in_(analysis_ids)).all()
        for rec in intel_records:
            if rec.insights:
                matched = rec.insights.get("matched_skills", [])
                for s in matched:
                    user_skills.add(s.strip().lower())

    # 2. Fetch target roles
    candidate_profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    target_roles = []
    if candidate_profile and candidate_profile.target_roles:
        target_roles = candidate_profile.target_roles
    
    # Empty profile/roles checks
    if not target_roles and histories:
        # Fallback to recommended roles in latest history
        latest = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
        if latest and latest.recommended_roles:
            target_roles = latest.recommended_roles

    # Unpack target role demand
    if not target_roles:
        demand = DEFAULT_FALLBACK
        title_display = "General Software Engineering"
    else:
        # If multiple target roles are present, we match the first one but list others
        title_display = target_roles[0]
        demand = resolve_target_demand(title_display)

    # 3. Match comparison
    trend_skills = demand["trending_skills"]
    emerg_techs = demand["emerging_technologies"]
    all_market_skills = set([s.lower() for s in trend_skills + emerg_techs])

    strong_in = []
    market_gaps = []

    for s in trend_skills:
        if s.lower() in user_skills:
            strong_in.append(s)
        else:
            market_gaps.append(s)

    for s in emerg_techs:
        if s.lower() in user_skills:
            strong_in.append(s)
        else:
            market_gaps.append(s)

    # 4. Dynamic Opportunity Score calculation (0-100)
    total_skills = len(trend_skills) + len(emerg_techs)
    match_count = len(strong_in)
    
    if total_skills > 0:
        base_pct = (match_count / total_skills) * 100
        # Give a small base boost if they have any matches to keep them motivated
        opportunity_score = min(100, max(0, round(base_pct + (15 if match_count > 0 else 0))))
    else:
        opportunity_score = 50

    return {
        "target_role": title_display,
        "demand_signal": demand["demand_signal"],
        "career_signal": demand["career_signal"],
        "trending_skills": trend_skills,
        "emerging_technologies": emerg_techs,
        "strong_skills": strong_in,
        "market_gaps": market_gaps,
        "opportunity_score": opportunity_score,
        # Disclosed to the UI: trend labels come from a curated snapshot,
        # not a live market-data API.
        "data_source": "curated_snapshot"
    }
