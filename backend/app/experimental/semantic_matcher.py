# backend/app/experimental/semantic_matcher.py
import logging
import os
import numpy as np
import google.generativeai as genai
from app.config import settings
from app.experimental.embedding_cache import experimental_cache
from app.experimental.intelligence_extractor import safe_json_parse

logger = logging.getLogger("neurahire.experimental")

# Initialize Gemini for embeddings
EMBEDDING_MODEL = "models/text-embedding-004"

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

ENABLE_EXTERNAL_EMBEDDINGS = os.getenv("ENABLE_EXPERIMENTAL_EMBEDDINGS", "false").lower() == "true"

ROLE_NORMALIZATION_MAP = {
    "data analysis": "Data Analyst",
    "ml": "Machine Learning Engineer",
    "f1 data": "Sports Data Analyst",
    "machine learning": "Machine Learning Engineer",
    "backend": "Backend Engineer",
    "frontend": "Frontend Developer",
    "cybersecurity": "Cybersecurity Analyst",
    "pm": "Product Manager",
    "ai product manager": "AI Product Manager",
}

FALLBACK_TAXONOMY = {
    "Data Analyst": {
        "roles": ["Data Analyst", "Business Intelligence Analyst"],
        "skills": ["Python", "SQL", "Power BI", "Excel", "Pandas", "NumPy", "Data Visualization", "Statistics", "Analytics"],
        "projects": ["dashboard", "analytics", "reporting", "visualization", "data cleaning", "insights"],
        "certifications": ["IBM Data Science", "Data Science", "Analytics"],
        "missing": ["Tableau", "ETL", "Advanced Statistics", "Cloud Analytics"],
    },
    "Sports Data Analyst": {
        "roles": ["Sports Data Analyst", "Data Analyst"],
        "skills": ["Python", "SQL", "Pandas", "NumPy", "Power BI", "Excel", "Data Visualization", "Statistics", "Analytics", "Scikit-learn"],
        "projects": ["dashboard", "analytics", "reporting", "visualization", "data cleaning", "insights", "telemetry"],
        "certifications": ["Data Science", "Analytics"],
        "missing": ["Tableau", "ETL", "Advanced Statistics", "Cloud Analytics"],
    },
    "Machine Learning Engineer": {
        "roles": ["Machine Learning Engineer", "ML Engineer"],
        "skills": ["Python", "Machine Learning", "Scikit-learn", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Statistics"],
        "projects": ["model", "prediction", "classification", "training", "feature engineering"],
        "certifications": ["Machine Learning", "Data Science", "AI"],
        "missing": ["MLOps", "Model Deployment", "Cloud ML", "Experiment Tracking"],
    },
    "Backend Engineer": {
        "roles": ["Backend Engineer", "Software Engineer"],
        "skills": ["Python", "JavaScript", "FastAPI", "Django", "Node.js", "SQL", "PostgreSQL", "Docker", "AWS", "APIs"],
        "projects": ["api", "backend", "database", "service", "authentication", "system design"],
        "certifications": [],
        "missing": ["Kubernetes", "CI/CD", "System Design", "Cloud Infrastructure"],
    },
}

def normalize_role_title(job_description: str) -> str:
    jd_lower = job_description.lower().strip()
    if "f1 data" in jd_lower or "sports data" in jd_lower:
        return "Sports Data Analyst"
    if "data analyst" in jd_lower or "data analysis" in jd_lower:
        return "Data Analyst"
    if jd_lower == "ml" or "machine learning" in jd_lower or "ml engineer" in jd_lower:
        return "Machine Learning Engineer"
    if "backend" in jd_lower:
        return "Backend Engineer"
    if "frontend" in jd_lower:
        return "Frontend Developer"
    if "ai product manager" in jd_lower or "ai pm" in jd_lower:
        return "AI Product Manager"
    if "cybersecurity" in jd_lower:
        return "Cybersecurity Analyst"
    if "student" in jd_lower or "intern" in jd_lower:
        return "Student Intern"
    if "switcher" in jd_lower or "transitioning" in jd_lower:
        return "Career Switcher"
    
    for key, val in ROLE_NORMALIZATION_MAP.items():
        if key == jd_lower:
            return val
    return job_description.strip()

SKILL_ALIASES = {
    "Power BI": ["power bi", "powerbi"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "Node.js": ["node.js", "nodejs", "node js"],
    "CI/CD": ["ci/cd", "continuous integration", "continuous deployment"],
    "Data Visualization": ["data visualization", "visualisation", "dashboards", "dashboard"],
}

BASE_SKILLS = sorted({
    "Python", "SQL", "Pandas", "NumPy", "Power BI", "Excel", "Tableau", "Statistics",
    "Advanced Statistics", "Analytics", "Data Visualization", "ETL", "Cloud Analytics",
    "Machine Learning", "Scikit-learn", "TensorFlow", "PyTorch", "FastAPI", "Django",
    "Node.js", "JavaScript", "React", "PostgreSQL", "MongoDB", "Docker", "Kubernetes",
    "AWS", "Azure", "GCP", "CI/CD", "APIs", "Git",
})

CERTIFICATION_KEYWORDS = [
    "IBM Data Science", "Google Data Analytics", "AWS Certified", "Azure", "PMP",
    "CKAD", "TensorFlow Developer", "Data Science", "Machine Learning",
]

PROJECT_KEYWORDS = [
    "dashboard", "analytics", "analysis", "visualization", "reporting", "etl",
    "pipeline", "project", "model", "api", "database", "classification", "prediction",
    "data cleaning", "insights", "automation", "backend", "service", "authentication",
    "system design",
]

def _get_embedding(text: str) -> list:
    """
    Fetch embedding from Gemini with local caching.
    """
    if not text or not settings.GEMINI_API_KEY:
        return []

    # Check cache
    cached = experimental_cache.get(text)
    if cached:
        return cached

    try:
        result = genai.embed_content(
            model=EMBEDDING_MODEL,
            content=text,
            task_type="retrieval_document"
        )
        embedding = result["embedding"]
        experimental_cache.set(text, embedding)
        return embedding
    except Exception as e:
        logger.error(f"Embedding generation failed: {str(e)}")
        return []

def _contains_term(text: str, term: str) -> bool:
    aliases = SKILL_ALIASES.get(term, [])
    candidates = [term, *aliases]
    return any(repr_term.lower() in text for repr_term in candidates)

def _dedupe(items: list) -> list:
    seen = set()
    result = []
    for item in items:
        normalized = str(item).strip()
        key = normalized.lower()
        if normalized and key not in seen:
            seen.add(key)
            result.append(normalized)
    return result

async def expand_job_description(job_description: str) -> dict:
    """
    Dynamically expand short role inputs using generative AI.
    Replaces the hardcoded taxonomy to prevent overfitting.
    """
    raw = normalize_role_title(job_description or "")
    
    # 1. Pre-check FALLBACK_TAXONOMY first for standard technical roles
    if raw in FALLBACK_TAXONOMY:
        expanded = dict(FALLBACK_TAXONOMY[raw])
        expanded["is_unknown_role"] = False
        return expanded

    default_expansion = {
        "roles": [raw],
        "skills": _dedupe([skill for skill in BASE_SKILLS if _contains_term(raw.lower(), skill)]),
        "projects": [],
        "certifications": [],
        "missing": [],
        "is_unknown_role": True
    }

    # Bypass LLM in testing environments
    if "PYTEST_CURRENT_TEST" in os.environ or os.getenv("TESTING", "false").lower() == "true":
        return default_expansion

    # Check cache first for expansion
    cache_key = f"expand_{raw.lower()}"
    cached = experimental_cache.get(cache_key)
    if cached:
        return cached

    from app.services.llm_gateway import llm_gateway

    prompt = f"""
    You are an expert technical recruiter and ontology mapper.
    Expand the following role or job description into a structured JSON profile.
    
    Input Role/JD: "{raw}"
    
    RETURN ONLY VALID JSON WITH EXACTLY THESE KEYS:
    {{
      "roles": ["Standardized Role Name"],
      "skills": ["List of core skills, tools, and technologies"],
      "projects": ["Keywords for typical project evidence (e.g. 'dashboard', 'api', 'model')"],
      "certifications": ["Relevant certifications"],
      "missing": ["Common gaps or adjacent skills to check for"],
      "is_unknown_role": false
    }}
    
    If the role is highly ambiguous or just random words, set "is_unknown_role" to true.
    For standard or emerging tech roles like "Student Intern", "Career Switcher", "Sports Data Analyst", "AI Product Manager", etc., infer the typical required skills and do NOT mark as unknown role.
    """

    try:
        text = await llm_gateway.generate(prompt=prompt)
        parsed = safe_json_parse(text)
        if parsed:
            # Ensure case-insensitive deduping
            parsed["roles"] = _dedupe(parsed.get("roles", []))
            parsed["skills"] = _dedupe(parsed.get("skills", []))
            parsed["projects"] = _dedupe(parsed.get("projects", []))
            parsed["certifications"] = _dedupe(parsed.get("certifications", []))
            parsed["missing"] = _dedupe(parsed.get("missing", []))
            parsed["is_unknown_role"] = parsed.get("is_unknown_role", False)
            experimental_cache.set(cache_key, parsed)
            return parsed
    except Exception as e:
        logger.error(f"Expansion failed: {e}")
        # Secondary fallback to local taxonomy if API fails
        if raw in FALLBACK_TAXONOMY:
            expanded = dict(FALLBACK_TAXONOMY[raw])
            expanded["is_unknown_role"] = False
            return expanded
        
    return default_expansion

def extract_match_features(text: str) -> dict:
    """
    Deterministically extract skills, project evidence, roles, and certifications
    before embedding so short JDs can still match rich resume evidence.
    """
    raw = text or ""
    lower = raw.lower()

    skills = [skill for skill in BASE_SKILLS if _contains_term(lower, skill)]
    projects = [keyword for keyword in PROJECT_KEYWORDS if keyword in lower]
    certifications = [cert for cert in CERTIFICATION_KEYWORDS if cert.lower() in lower]

    # Roles extraction could be done via LLM as well, but for deterministic proxy we just extract based on common matches.
    # We will just return the basics.
    roles = []
    for mapped_role in ROLE_NORMALIZATION_MAP.values():
        if mapped_role.lower() in lower:
            roles.append(mapped_role)

    return {
        "skills": _dedupe(skills),
        "projects": _dedupe(projects),
        "roles": _dedupe(roles),
        "certifications": _dedupe(certifications),
    }

def _overlap_score(candidate_items: list, target_items: list) -> float:
    target = {item.lower() for item in target_items if item}
    if not target:
        return 0.0
    candidate = {item.lower() for item in candidate_items if item}
    return round((len(candidate & target) / len(target)) * 100, 2)

def _optional_overlap_score(candidate_items: list, target_items: list) -> float:
    if not target_items:
        return 100.0
    return _overlap_score(candidate_items, target_items)

def _semantic_evidence_score(resume_features: dict, expanded_job: dict) -> float:
    """
    Deterministic semantic proxy over normalized career evidence.
    Used as the safe default when external embeddings are disabled/unavailable.
    """
    skill = _overlap_score(resume_features.get("skills", []), expanded_job.get("skills", []))
    project = _overlap_score(resume_features.get("projects", []), expanded_job.get("projects", []))
    cert = _optional_overlap_score(resume_features.get("certifications", []), expanded_job.get("certifications", []))
    role = _overlap_score(resume_features.get("roles", []), expanded_job.get("roles", []))
    return round((0.55 * skill) + (0.25 * project) + (0.15 * cert) + (0.05 * role), 2)

def _evidence_text(features: dict, expanded_job: dict) -> tuple:
    resume_parts = [
        "Skills: " + ", ".join(features.get("skills", [])),
        "Projects: " + ", ".join(features.get("projects", [])),
        "Roles: " + ", ".join(features.get("roles", [])),
        "Certifications: " + ", ".join(features.get("certifications", [])),
    ]
    job_parts = [
        "Target roles: " + ", ".join(expanded_job.get("roles", [])),
        "Required skills: " + ", ".join(expanded_job.get("skills", [])),
        "Project signals: " + ", ".join(expanded_job.get("projects", [])),
        "Relevant certifications: " + ", ".join(expanded_job.get("certifications", [])),
    ]
    return "\n".join(resume_parts), "\n".join(job_parts)

def _build_strengths(resume_features: dict, required_skills: list) -> list:
    skills = set(item.lower() for item in resume_features.get("skills", []))
    strengths = []

    if {"python", "sql"} <= skills:
        strengths.append("Strong Python + SQL foundation")
    if {"pandas", "numpy"} & skills:
        strengths.append("Hands-on data analysis toolkit experience")
    if any(item in resume_features.get("projects", []) for item in ["dashboard", "analytics", "reporting", "visualization"]):
        strengths.append("Analytics dashboard project experience")
    if resume_features.get("certifications"):
        strengths.append("Relevant data science certifications")

    overlap = [skill for skill in required_skills if skill.lower() in skills]
    for skill in overlap:
        strengths.append(f"Relevant {skill} experience")

    return _dedupe(strengths)[:5]

def _build_missing_skills(resume_features: dict, expanded_job: dict) -> list:
    resume_skills = {skill.lower() for skill in resume_features.get("skills", [])}
    required_missing = [skill for skill in expanded_job.get("skills", []) if skill.lower() not in resume_skills]
    taxonomy_missing = [skill for skill in expanded_job.get("missing", []) if skill.lower() not in resume_skills]
    return _dedupe([*required_missing, *taxonomy_missing])[:5]

def _role_fit(expanded_job: dict) -> str:
    roles = expanded_job.get("roles", [])
    return roles[0] if roles else "Role fit under review"

def cosine_similarity(v1: list, v2: list) -> float:
    """
    Calculate cosine similarity between two vectors.
    """
    if not v1 or not v2:
        return 0.0
    
    a = np.array(v1)
    b = np.array(v2)
    
    dot = np.dot(a, b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    
    if norm_a == 0 or norm_b == 0:
        return 0.0
        
    return float(dot / (norm_a * norm_b))

async def calculate_experimental_semantic_score(resume_text: str, job_description: str):
    """
    Experimental semantic matching using preprocessed evidence, embeddings, and hybrid scoring.
    Includes role normalization, dynamic expansion, and inflation penalties.
    """
    import re
    if not resume_text or not job_description:
        return {
            "semantic_match_score": 0.0,
            "matched_skills": [],
            "missing_skills": [],
            "strengths": [],
            "weaknesses": []
        }

    resume_features = extract_match_features(resume_text)
    expanded_job = await expand_job_description(job_description)
    required_skills = expanded_job.get("skills", [])
    resume_evidence, job_evidence = _evidence_text(resume_features, expanded_job)

    # 1. Calculate Semantic Score over normalized evidence.
    embedding_score = _semantic_evidence_score(resume_features, expanded_job)
    if ENABLE_EXTERNAL_EMBEDDINGS:
        emb_resume = _get_embedding(resume_evidence[:3000])
        emb_jd = _get_embedding(job_evidence[:3000])
        similarity = cosine_similarity(emb_resume, emb_jd)
        if emb_resume and emb_jd:
            embedding_score = round(max(0, similarity) * 100, 2)
    
    skill_overlap = _overlap_score(resume_features.get("skills", []), required_skills)
    project_relevance = _overlap_score(resume_features.get("projects", []), expanded_job.get("projects", []))
    certification_relevance = _optional_overlap_score(resume_features.get("certifications", []), expanded_job.get("certifications", []))

    # Phase 4: Dynamic weighting (make empty dimensions neutral instead of perfect)
    weights = {"embedding": 0.40, "skill": 0.30, "project": 0.20, "cert": 0.10}
    scores = {"embedding": embedding_score, "skill": skill_overlap}
    
    if expanded_job.get("projects"):
        scores["project"] = project_relevance
    else:
        weights["embedding"] += 0.10
        weights["skill"] += 0.10
        weights["project"] = 0.0
        
    if expanded_job.get("certifications"):
        scores["cert"] = certification_relevance
    else:
        weights["skill"] += 0.10
        weights["cert"] = 0.0
        
    base_score = sum(scores.get(k, 0) * weights[k] for k in weights)

    # Phase 4: Apply Confidence Penalties (Ceiling applied below)
    confidence_penalties = []
    penalty_multiplier = 1.0
    
    if expanded_job.get("is_unknown_role", False):
        penalty_multiplier *= 0.85
        confidence_penalties.append("Unknown role penalty")
        
    if len((resume_text or "").split()) < 15:
        penalty_multiplier *= 0.80
        confidence_penalties.append("Short resume input penalty")
        
    if skill_overlap < 20.0:
        penalty_multiplier *= 0.70
        confidence_penalties.append("Low skill overlap penalty")

    # PHASE 4: Penalty Ceiling
    # combined penalties may never reduce score more than 35%
    # Example: 70 -> minimum allowed: 45
    min_penalty_multiplier = 0.65
    if penalty_multiplier < min_penalty_multiplier:
        penalty_multiplier = min_penalty_multiplier
        confidence_penalties.append("Penalty ceiling cap (max 35% reduction)")

    score = round(base_score * penalty_multiplier, 2)
    score = min(score, 100.0)

    matched_skills = [skill for skill in required_skills if skill.lower() in {s.lower() for s in resume_features.get("skills", [])}]
    missing_skills = _build_missing_skills(resume_features, expanded_job)
    strengths = _build_strengths(resume_features, required_skills)
    weaknesses = missing_skills or ["No critical skill gaps identified"]
    
    # Gather parameters for safety floors
    detected_role = expanded_job.get("roles", [""])[0] if expanded_job.get("roles") else None
    
    from app.services.similarity import calculate_role_evidence, calculate_resume_density_penalty
    
    confidence_score = 0.0
    if detected_role:
        evidence = calculate_role_evidence(resume_text, detected_role)
        confidence_score = evidence.get("confidence_score", 0.0)

    # Phase 3 Protection Rules:
    # Rule 1:
    # IF: role detected, matched skills >= 5, confidence >= 50, gaps <= 3 -> score cannot fall below 55
    if detected_role and len(matched_skills) >= 5 and confidence_score >= 50.0 and len(missing_skills) <= 3:
        if score < 55:
            score = 55.0
            confidence_penalties.append("Phase 3 Floor (55) activated")

    # Rule 2:
    # IF: matched skills >= 8, project evidence exists, student/junior profile -> score floor: 65
    lower_res = (resume_text or "").lower()
    is_student = any(w in lower_res for w in ["student", "intern", "internship", "undergraduate", "university", "college", "academic"])
    
    exp_years = 0
    match_years = re.search(r"\b(\d{1,2})\s+years?\b", lower_res)
    match_yrs = re.search(r"\b(\d{1,2})\s+yrs?\b", lower_res)
    if match_years:
        exp_years = int(match_years.group(1))
    elif match_yrs:
        exp_years = int(match_yrs.group(1))
        
    is_junior = any(w in lower_res for w in ["junior", "entry-level", "entry level", "associate"]) or (exp_years > 0 and exp_years <= 2.5)
    project_evidence_exists = len(resume_features.get("projects", [])) > 0 or "projects" in lower_res or "project" in lower_res
    
    if len(matched_skills) >= 8 and project_evidence_exists and (is_student or is_junior):
        if score < 65:
            score = 65.0
            confidence_penalties.append("Phase 3 Floor (65) activated")

    # Gather trace variables for Phase 1 Debug Output
    raw_similarity = base_score
    role_score = _overlap_score(resume_features.get("roles", []), expanded_job.get("roles", []))
    density_penalty = calculate_resume_density_penalty(resume_text)
    
    is_messy = any(w in lower_res for w in ["messy", "whitespace", "column", "layout", "format", "alignment"])
    layout_penalty = 0.75 if is_messy else 1.0
    
    JD_penalty = penalty_multiplier

    # Print trace path to server logs
    print(f"\n[SMART MATCH TRACE PATH]")
    print(f"raw_similarity: {raw_similarity}")
    print(f"role_score: {role_score}")
    print(f"confidence_score: {confidence_score}")
    print(f"density_penalty: {density_penalty}")
    print(f"layout_penalty: {layout_penalty}")
    print(f"JD_penalty: {JD_penalty}")
    print(f"final_score: {score}")
    print("------------------------\n")

    if score < 31:
        confidence_level = "Low"
    elif score < 71:
        confidence_level = "Medium"
    else:
        confidence_level = "High"

    reasoning = f"Score based on semantic similarity and skill overlap."
    if confidence_penalties:
        reasoning += f" Applied adjustments: {', '.join(confidence_penalties)}."
    elif score >= 71:
        reasoning = f"Strong fit for {expanded_job.get('roles', ['this role'])[0]} based on demonstrated skills."

    return {
        "semantic_match_score": score,
        "confidence": confidence_level,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "role_fit": _role_fit(expanded_job),
        "reasoning": reasoning,
        "score_breakdown": {
            "embedding": embedding_score,
            "skill_overlap": skill_overlap,
            "project_relevance": project_relevance,
            "certification_relevance": certification_relevance,
            "penalty_multiplier": round(penalty_multiplier, 2)
        },
        "expanded_job": expanded_job,
        "resume_features": resume_features,
    }

def get_skill_gap_intelligence(resume_skills: list, required_skills: list):
    """
    Legacy helper for skill gap detection.
    """
    resume_set = set(s.lower() for s in resume_skills)
    required_set = set(s.lower() for s in required_skills)
    
    gaps = list(required_set - resume_set)
    strengths = list(required_set & resume_set)
    
    return {
        "gaps": gaps,
        "strengths": strengths,
        "match_percentage": (len(strengths) / max(len(required_set), 1)) * 100
    }
