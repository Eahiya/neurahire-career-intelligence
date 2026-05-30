# =========================================
# backend/app/services/suggestor.py
# Refined Suggestion Generator (v5.0 — Student & Junior Calibration)
# =========================================

from typing import List

BLACKLIST = {
    "and", "with", "from", "this", "that", "will", "have", "your",
    "we", "you", "our", "job", "description", "looking", "preferred",
    "skills", "responsibilities", "requirements", "team", "company",
    "experience", "ability", "knowledge", "apply", "responsibilities",
    "hands-on", "students", "reports", "title", "or", "extraction",
    "encouraged", "apply", "responsibilities", "hands on", "hands-on experience",
    "student", "role", "candidates", "candidate", "position", "work", "duties",
    "collaborate", "teamwork", "flexible", "motivated"
}


def find_missing_keywords(resume_text: str, job_description: str) -> List[str]:
    """
    Identify missing keywords from a job description that are not present in the resume.
    Filters strictly against the comprehensive skill ontology to prevent raw token leakage.
    Uses universal boundary-safe extractors to prevent JD fragment leakage.
    """
    from .similarity import extract_skills_universal

    # Extract clean, verified skills from both Job Description and Resume text
    jd_skills = {s.lower() for s in extract_skills_universal(job_description)}
    resume_skills = {s.lower() for s in extract_skills_universal(resume_text)}

    if not jd_skills:
        return []

    # Strict blacklist exclusion
    jd_skills = {s for s in jd_skills if s not in BLACKLIST}
    resume_skills = {s for s in resume_skills if s not in BLACKLIST}

    missing = []
    for skill in jd_skills:
        # Partial match protection (e.g. "data analysis" vs "analysis")
        if not any(skill in rsk or rsk in skill for rsk in resume_skills):
            missing.append(skill)

    # Sort by importance proxy (longer phrases first)
    missing.sort(key=len, reverse=True)

    # Deduplicate overlapping phrases
    condensed = []
    for s in missing:
        if not any(s in existing for existing in condensed):
            condensed.append(s)

    return condensed[:10]


def deduplicate_suggestions(suggestions: List[str]) -> List[str]:
    """
    Semantically deduplicate suggestions to prevent duplicate intents like
    'Build analytics dashboard' and 'Build visualization dashboard'.
    Limits to a maximum of 5 unique recommendations.
    """
    unique_suggestions = []
    seen_intents = set()
    
    for sug in suggestions:
        sug_lower = sug.lower()
        
        # Define semantic clusters / intents
        intent = None
        if "dashboard" in sug_lower or "visualization" in sug_lower:
            intent = "dashboard"
        elif "sql" in sug_lower or "database" in sug_lower or "postgres" in sug_lower:
            intent = "database"
        elif "model" in sug_lower or "train" in sug_lower or "pytorch" in sug_lower or "tensorflow" in sug_lower:
            intent = "ai_model"
        elif "project" in sug_lower or "evidence gap" in sug_lower:
            intent = "project_evidence"
        elif "experience" in sug_lower or "profile enhancement" in sug_lower:
            intent = "experience_star"
        elif "quantify" in sug_lower or "metric" in sug_lower:
            intent = "quantification"
            
        if intent:
            if intent in seen_intents:
                continue
            seen_intents.add(intent)
            
        # Avoid duplicate exact matches
        if sug not in unique_suggestions:
            unique_suggestions.append(sug)
            
    return unique_suggestions[:5]


def generate_suggestions(
    missing_skills: List[str],
    project_score: float = 1.0,
    experience_score: float = 1.0,
    detected_role: str = "general"
) -> List[str]:
    """
    Generate action-oriented, evidence-backed recommendations based on missing skills and layout gaps.
    Bans raw JD token extraction entirely.
    """
    if not missing_skills and project_score >= 0.7 and experience_score >= 0.7:
        return ["✅ Your career profile demonstrates high alignment with no major skill or evidence gaps."]

    suggestions = []

    # 1. Actionable skill-gap recommendations based on concrete domains
    for skill in missing_skills[:5]:
        skill_lower = skill.lower()
        
        # Data/Analytics skills
        if any(kw in skill_lower for kw in ["tableau", "power bi", "analytics", "statistics", "data science", "excel", "visualization"]):
            suggestions.append(
                f"📊 **Data/Analytics**: Build a dedicated **{skill}** dashboard project visualizing a complex domain dataset. Highlight quantified optimization achievements (e.g., 'reduced processing latency by 20%')."
            )
        # Machine Learning/AI skills
        elif any(kw in skill_lower for kw in ["pytorch", "tensorflow", "scikit-learn", "deep learning", "nlp", "ai", "model"]):
            suggestions.append(
                f"🧠 **AI/ML**: Build and train a custom **{skill}** model (e.g., supervised classification or LLM fine-tuning), detailing the training parameters, dataset size, and validation metrics."
            )
        # Backend/DB/Cloud skills
        elif any(kw in skill_lower for kw in ["sql", "postgres", "mongodb", "fastapi", "django", "flask", "aws", "docker", "kubernetes"]):
            suggestions.append(
                f"⚙️ **Backend & Infrastructure**: Implement a secure backend service or database schema utilizing **{skill}**. Integrate connection pooling, indexing, or auto-scaling metrics to prove production durability."
            )
        # Frontend/UX skills
        elif any(kw in skill_lower for kw in ["react", "javascript", "typescript", "figma", "tailwind", "next"]):
            suggestions.append(
                f"🎨 **Frontend & UX**: Design and deploy a responsive, highly accessible (WCAG compliant) interface in **{skill}**, demonstrating clean component reusability and interactive state synchronization."
            )
        # Fallback for generic/mixed skills
        else:
            suggestions.append(
                f"💡 **Skill Development**: Integrate a concrete, metric-backed project section or professional experience highlighting the active application of **{skill}**."
            )

    # 2. Verified Project Gaps
    if project_score < 0.4:
        suggestions.append(
            f"📁 **Evidence Gap**: Add at least one comprehensive project section showcasing your direct execution of core tools relevant to **{detected_role}**."
        )

    # 3. Verified Experience Gaps / Active Voice deficiencies
    if experience_score < 0.4:
        suggestions.append(
            "📈 **Profile Enhancement**: Recalibrate your professional history bullet points. Start each bullet with a strong action verb (e.g., 'Spearheaded', 'Optimized') and explicitly structure achievements using the STAR methodology."
        )

    suggestions.append(
        "🚀 **General Strategy**: Always quantify your impact (%, $, scale, or speed improvements) to satisfy rigorous technical recruiter standards."
    )

    # Apply semantic deduplication and limit to 5 suggestions
    return deduplicate_suggestions(suggestions)
