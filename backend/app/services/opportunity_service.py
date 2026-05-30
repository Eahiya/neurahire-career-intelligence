# backend/app/services/opportunity_service.py
from sqlalchemy.orm import Session
from app.db.models import AnalysisHistory, IntelligenceMetadata, CareerGoal, CandidateProfile
import re

OPPORTUNITIES_MOCK_DB = {
    "AI Engineer": [
        {
            "title": "Generative AI Engineer",
            "role": "AI Engineer",
            "company": "DeepMind Partner Corp",
            "required_skills": ["Python", "LLMs", "Vector DB", "RAG", "PyTorch"],
            "difficulty": "Hard",
            "source": "LinkedIn",
            "type": "Full-time",
            "location": "Remote",
            "company_size": "Enterprise",
            "salary": 160000,
            "base_reason": "Direct match for your AI career goal. DeepMind's partner is accelerating GenAI deployment and your background in PyTorch aligns perfectly."
        },
        {
            "title": "Machine Learning Engineer (NLP Focus)",
            "role": "AI Engineer",
            "company": "Cognitive Nexus Inc",
            "required_skills": ["Python", "Transformers", "Fine-tuning", "vLLM"],
            "difficulty": "Medium",
            "source": "Indeed",
            "type": "Full-time",
            "location": "San Francisco",
            "company_size": "Startup",
            "salary": 145000,
            "base_reason": "High demand role. Cognitive Nexus is building next-generation agent workflows using fine-tuned open-source models."
        },
        {
            "title": "GenAI Project: Multimodal RAG Assistant",
            "role": "AI Engineer",
            "company": "OpenSource Labs",
            "required_skills": ["LangChain", "LlamaIndex", "Vector DB"],
            "difficulty": "Easy",
            "source": "GitHub Jobs",
            "type": "Project opportunity",
            "location": "Remote",
            "company_size": "Startup",
            "salary": 80000,
            "base_reason": "Excellent practical sandbox to implement RAG vectors and build out your public portfolio footprint."
        },
        {
            "title": "Deep Learning Specialization Path",
            "role": "AI Engineer",
            "company": "Coursera Partner",
            "required_skills": ["Neural Networks", "PyTorch"],
            "difficulty": "Easy",
            "source": "NeuraHire Academy",
            "type": "Certification path",
            "location": "Remote",
            "company_size": "Enterprise",
            "salary": 0,
            "base_reason": "Structured deep learning certification path to build foundation credentials."
        }
    ],
    "Data Analyst": [
        {
            "title": "Data Analyst (Strategic Growth)",
            "role": "Data Analyst",
            "company": "Fintech Solutions Ltd",
            "required_skills": ["SQL", "Power BI", "Tableau", "Statistics"],
            "difficulty": "Medium",
            "source": "LinkedIn",
            "type": "Full-time",
            "location": "New York",
            "company_size": "Enterprise",
            "salary": 115000,
            "base_reason": "Great match for your analytics profile. Focus is on business metrics visualization and predictive forecasting."
        },
        {
            "title": "Junior Business Intelligence Analyst",
            "role": "Data Analyst",
            "company": "Retail Dynamics Co",
            "required_skills": ["SQL", "Excel", "Tableau"],
            "difficulty": "Easy",
            "source": "Greenhouse",
            "type": "Entry-level",
            "location": "Remote",
            "company_size": "Startup",
            "salary": 85000,
            "base_reason": "High placement likelihood. Ideal launchpad to establish commercial database reporting credentials."
        },
        {
            "title": "Interactive Operations Dashboard",
            "role": "Data Analyst",
            "company": "Kaggle Sandbox",
            "required_skills": ["Power BI", "Excel", "Statistics"],
            "difficulty": "Easy",
            "source": "Kaggle",
            "type": "Project opportunity",
            "location": "Remote",
            "company_size": "Startup",
            "salary": 0,
            "base_reason": "Hands-on data storytelling sandbox that showcases clean exploratory analytics and charts."
        }
    ],
    "Backend Developer": [
        {
            "title": "Backend API Architect",
            "role": "Backend Developer",
            "company": "CloudStream Systems",
            "required_skills": ["FastAPI", "Docker", "PostgreSQL", "Redis"],
            "difficulty": "Hard",
            "source": "Greenhouse",
            "type": "Full-time",
            "location": "Remote",
            "company_size": "Enterprise",
            "salary": 155000,
            "base_reason": "Strong match for backend goals. Requires experience building stateless async APIs and container scaling."
        },
        {
            "title": "Junior Backend Engineer",
            "role": "Backend Developer",
            "company": "SaaS Factory",
            "required_skills": ["FastAPI", "PostgreSQL", "Docker"],
            "difficulty": "Easy",
            "source": "Indeed",
            "type": "Entry-level",
            "location": "Austin",
            "company_size": "Startup",
            "salary": 95000,
            "base_reason": "Entry-level vacancy utilizing the exact backend stack you have optimized."
        },
        {
            "title": "Secure Async Webhooks microservice",
            "role": "Backend Developer",
            "company": "IndieHackers Hub",
            "required_skills": ["FastAPI", "Redis", "Docker"],
            "difficulty": "Medium",
            "source": "GitHub Jobs",
            "type": "Project opportunity",
            "location": "Remote",
            "company_size": "Startup",
            "salary": 70000,
            "base_reason": "Microservice project target to add real-world high-throughput webhook handling experience to your GitHub portfolio."
        }
    ]
}

DEFAULT_MOCK_OPPORTUNITIES = [
    {
        "title": "Junior Software Engineer",
        "role": "Software Engineering",
        "company": "Global Tech Corp",
        "required_skills": ["Python", "SQL", "Docker", "Git"],
        "difficulty": "Medium",
        "source": "Indeed",
        "type": "Entry-level",
        "location": "Remote",
        "company_size": "Enterprise",
        "salary": 105000,
        "base_reason": "Great starting role for generalist software developers looking to build full-stack enterprise skills."
    },
    {
        "title": "Full-Stack Development BootCamp",
        "role": "Software Engineering",
        "company": "NeuraHire Academy",
        "required_skills": ["Python", "SQL", "Cloud Infrastructure"],
        "difficulty": "Easy",
        "source": "NeuraHire Academy",
        "type": "Certification path",
        "location": "Remote",
        "company_size": "Startup",
        "salary": 0,
        "base_reason": "Standardizing your programming foundational base with automated testing and cloud deployments."
    }
]

def resolve_target_opportunities(target_role: str) -> list:
    """
    Resolves a clean array of mock opportunities based on role keywords.
    """
    if not target_role:
        return DEFAULT_MOCK_OPPORTUNITIES

    role_clean = target_role.lower()
    if "ai" in role_clean or "machine learning" in role_clean or "ml" in role_clean:
        return OPPORTUNITIES_MOCK_DB["AI Engineer"]
    elif "data" in role_clean or "analytics" in role_clean or "analyst" in role_clean:
        return OPPORTUNITIES_MOCK_DB["Data Analyst"]
    elif "backend" in role_clean or "engineer" in role_clean or "developer" in role_clean:
        return OPPORTUNITIES_MOCK_DB["Backend Developer"]

    return DEFAULT_MOCK_OPPORTUNITIES

def get_opportunities(user_id: int, db: Session) -> list:
    """
    Dynamically identifies relevant opportunities based on:
    - User career goals
    - Parse profile skills
    - Recommended roles in latest analysis history
    - Market intelligence match indicators
    """
    # 1. Fetch user parsed skills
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

    # 2. Extract active goals & predicted roles
    goals = db.query(CareerGoal).filter(CareerGoal.user_id == user_id).all()
    goal_roles = [g.target_role for g in goals]
    
    candidate_profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    target_roles = []
    if candidate_profile and candidate_profile.target_roles:
        target_roles = candidate_profile.target_roles

    # Fallback targets if no profile/goals exist but history is present
    if not target_roles and not goal_roles and histories:
        latest = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).order_by(AnalysisHistory.created_at.desc()).first()
        if latest and latest.recommended_roles:
            target_roles = latest.recommended_roles

    # Assemble comprehensive list of opportunities to evaluate
    all_targets = list(set(goal_roles + target_roles))
    
    raw_opps = []
    if not all_targets:
        raw_opps = DEFAULT_MOCK_OPPORTUNITIES
    else:
        for t in all_targets:
            raw_opps.extend(resolve_target_opportunities(t))
            
    # De-duplicate raw opportunities by title + company
    seen = set()
    unique_opps = []
    for o in raw_opps:
        key = (o["title"], o["company"])
        if key not in seen:
            seen.add(key)
            unique_opps.append(o)

    # 3. Dynamic Match Scoring & AI reasoning generation
    enriched_opportunities = []
    for opp in unique_opps:
        req_skills = opp["required_skills"]
        matched_skills = [s for s in req_skills if s.lower() in user_skills]
        missing_skills = [s for s in req_skills if s.lower() not in user_skills]

        # Score math
        total_req = len(req_skills)
        if total_req > 0:
            match_ratio = len(matched_skills) / total_req
            # Calculate dynamic score with standard parameters
            base_score = round(50 + (match_ratio * 40))
        else:
            match_ratio = 0.0
            base_score = 50

        # Add active target role overlap bonus (+10)
        is_direct_goal = any(opp["role"].lower() in gr.lower() for gr in goal_roles)
        bonus = 10 if is_direct_goal else 0
        match_score = min(100, max(10, base_score + bonus))

        # Dynamic AI reasoning
        if match_score >= 80:
            reason = f"Excellent match! You possess {round(match_ratio * 100)}% of the critical skills ({', '.join(matched_skills)}) required. {opp['base_reason']}"
        elif match_score >= 60:
            reason = f"Strong potential stepping stone. While you are missing {len(missing_skills)} key skills ({', '.join(missing_skills)}), you already master {', '.join(matched_skills) if matched_skills else 'programming concepts'}. {opp['base_reason']}"
        else:
            reason = f"Expansion path. This opportunity will challenge you to pick up {', '.join(missing_skills)}, adding vital stack capabilities to your portfolio. {opp['base_reason']}"

        enriched_opportunities.append({
            "title": opp["title"],
            "role": opp["role"],
            "company": opp["company"],
            "match_score": match_score,
            "reason": reason,
            "missing_skills": missing_skills,
            "difficulty": opp["difficulty"],
            "source": opp["source"],
            "type": opp["type"],
            "location": opp.get("location", "Remote"),
            "company_size": opp.get("company_size", "Unknown"),
            "salary": opp.get("salary", 0)
        })

    # Sort opportunities by match score descending to present best opportunities first
    enriched_opportunities.sort(key=lambda x: x["match_score"], reverse=True)
    return enriched_opportunities
