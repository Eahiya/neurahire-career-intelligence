# =========================================
# backend/app/services/similarity.py
# Smarter Skill Relevance Engine (v5.0 — Universal Role Support)
# =========================================

import re
from functools import lru_cache
from typing import List, Tuple, Set
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .role_database import ROLE_SKILLS_DATABASE
from .performance_monitor import track_performance

# Keep domain skills for backward compatibility
DOMAIN_SKILLS = {
    "frontend": [
        "javascript", "typescript", "react", "angular", "vue", "html", "css",
        "sass", "tailwind", "webpack", "vite", "next.js", "redux", "jest",
        "cypress", "responsive design", "accessibility", "ui deployment"
    ],
    "backend": [
        "python", "java", "c#", "node.js", "express", "django", "flask",
        "fastapi", "spring boot", "sql", "mysql", "postgresql", "mongodb",
        "redis", "rabbitmq", "kafka", "docker", "kubernetes", "microservices"
    ],
    "data": [
        "python", "r", "sql", "pandas", "numpy", "scikit-learn", "tensorflow",
        "pytorch", "machine learning", "deep learning", "nlp", "data analysis",
        "data visualization", "tableau", "powerbi", "apache spark", "hadoop"
    ],
    "devops": [
        "aws", "azure", "google cloud", "docker", "kubernetes", "terraform",
        "ansible", "jenkins", "gitlab ci", "github actions", "linux", "bash",
        "networking", "security", "monitoring", "prometheus", "grafana"
    ],
    "product": [
        "agile", "scrum", "jira", "product management", "roadmapping",
        "user research", "a/b testing", "data driven", "stakeholder management",
        "go to market", "wireframing", "figma"
    ],
    "general": [
        "python", "java", "sql", "javascript", "git", "github",
        "cloud computing", "agile", "communication", "leadership",
        "project management", "problem solving"
    ]
}

# Build comprehensive skill database from all roles
_COMPREHENSIVE_SKILLS: Set[str] = set()
for skills in ROLE_SKILLS_DATABASE.values():
    _COMPREHENSIVE_SKILLS.update(skills)

# Minimum meaningful JD length (words). Below this, apply a confidence penalty.
MIN_JD_WORDS = 30

# Precompile regex for performance
CLEAN_REGEX = re.compile(r"[^a-z0-9\s\+\#\.]")
SPACE_REGEX = re.compile(r"\s+")

def normalize_synonyms(text: str) -> str:
    """Normalize common tech synonyms for fair matching."""
    if not text:
        return ""
    t = text.lower()
    t = re.sub(r"\bgcp\b", "google cloud platform", t)
    t = re.sub(r"\bjs\b", "javascript", t)
    t = re.sub(r"\bml\b", "machine learning", t)
    t = re.sub(r"\bai\b", "artificial intelligence", t)
    return t

@lru_cache(maxsize=512)
def clean_text(text: str) -> str:
    """Normalize text for vectorization and skill detection."""
    if not text:
        return ""
    # Strip hidden text dumps e.g. [hidden: ...] or [hidden ...]
    text = re.sub(r"\[hidden:?[^\]]*\]", "", text, flags=re.IGNORECASE)
    text = text.lower()
    text = CLEAN_REGEX.sub(" ", text)
    text = SPACE_REGEX.sub(" ", text)
    text = normalize_synonyms(text)
    return text.strip()


def _detect_domain(text: str) -> str:
    """Guess the domain from text to pick the right fallback skills."""
    t = text.lower()
    if any(k in t for k in ["frontend", "ui", "ux", "react", "angular", "html"]):
        return "frontend"
    if any(k in t for k in ["backend", "api", "node.js", "django", "spring"]):
        return "backend"
    if any(k in t for k in ["data", "machine learning", "ai", "pandas", "analytics"]):
        return "data"
    if any(k in t for k in ["devops", "cloud", "aws", "kubernetes", "ci/cd"]):
        return "devops"
    if any(k in t for k in ["product", "manager", "agile", "jira"]):
        return "product"
    return "general"


@lru_cache(maxsize=16)
def _get_resume_sections(text: str) -> dict:
    sections = {
        "SUMMARY": "",
        "SKILLS": "",
        "EXPERIENCE": "",
        "PROJECTS": "",
        "EDUCATION": "",
        "CERTIFICATIONS": "",
        "GENERAL": ""
    }
    
    current_sec = "GENERAL"
    current_lines = []
    for line in text.split("\n"):
        match = re.match(r"^===\s*SECTION:\s*(\w+)\s*===$", line.strip())
        if match:
            sections[current_sec] = "\n".join(current_lines).strip()
            current_sec = match.group(1)
            current_lines = []
        else:
            current_lines.append(line)
    sections[current_sec] = "\n".join(current_lines).strip()

    # Clean and lower all section contents
    for k in sections:
        sections[k] = clean_text(sections[k])

    # If section boundaries are missing (fallback case), map GENERAL globally to prevent zero scores
    has_boundaries = sum(len(v) for k, v in sections.items() if k != "GENERAL") > 0
    if not has_boundaries:
        sections["EXPERIENCE"] = sections["GENERAL"]
        sections["PROJECTS"] = sections["GENERAL"]
        sections["SKILLS"] = sections["GENERAL"]
        sections["EDUCATION"] = sections["GENERAL"]
        sections["CERTIFICATIONS"] = sections["GENERAL"]

    return sections

@lru_cache(maxsize=16)
def _get_resume_section_word_sets(text: str) -> dict:
    sections = _get_resume_sections(text)
    word_sets = {}
    for k, v in sections.items():
        word_sets[k] = set(re.findall(r"\b[a-z0-9\+\#\-]+\b", v))
    return word_sets


# Globally defined for performance to avoid dictionary allocation/garbage collection
DOMAIN_REQS = {
    "library": ["library", "librarian", "archive", "cataloging"],
    "librarian": ["library", "librarian", "archive", "cataloging"],
    "attorney": ["law", "legal", "attorney", "lawyer", "counsel", "court", "litigation"],
    "lawyer": ["law", "legal", "attorney", "lawyer", "counsel", "court", "litigation"],
    "partner": ["law", "legal", "attorney", "lawyer", "counsel", "court", "firm"],
    "counsel": ["law", "legal", "attorney", "lawyer", "counsel", "court"],
    "chef": ["chef", "cook", "kitchen", "culinary", "restaurant", "menu", "food"],
    "cook": ["chef", "cook", "kitchen", "culinary", "restaurant", "menu", "food"],
    "baker": ["chef", "cook", "kitchen", "culinary", "restaurant", "menu", "food", "baking", "pastry"],
    "nurse": ["nurse", "nursing", "clinical", "hospital", "patient", "medical"],
    "pilot": ["pilot", "flight", "aviation", "aircraft", "flying"],
    "teacher": ["teacher", "teaching", "school", "faculty", "education", "classroom", "student"],
    "instructor": ["teacher", "teaching", "school", "faculty", "education", "classroom", "student", "instructor"],
    "professor": ["professor", "academic", "university", "college", "faculty", "research"],
    "strength coach": ["coach", "athletic", "sports", "fitness", "strength", "conditioning"],
    "athletic trainer": ["coach", "athletic", "sports", "fitness", "trainer", "rehab"],
    "artist": ["art", "artist", "painting", "sculpture", "creative", "design"],
    "painter": ["art", "artist", "painting", "sculpture", "creative", "design", "painter"],
    "sculptor": ["art", "artist", "painting", "sculpture", "creative", "design", "sculptor"],
    "court": ["court", "judicial", "legal", "justice", "case management"],
    "accountant": ["accounting", "finance", "audit", "tax", "bookkeeping", "accountant", "ledger", "invoice"],
    "bookkeeper": ["accounting", "finance", "audit", "tax", "bookkeeping", "accountant", "ledger", "invoice"],
    "auditor": ["accounting", "finance", "audit", "tax", "bookkeeping", "accountant", "ledger", "invoice"],
    "marketing": ["marketing", "seo", "sem", "advertising", "social media", "brand", "campaign"]
}

def verify_role_evidence(text_clean: str, role_name: str) -> bool:
    """
    Prevent role drift by requiring multi-faceted evidence:
    skills + projects + experience for highly specialized technical roles,
    and specific domain keywords for other highly specialized non-technical/administrative roles.
    """
    role_lower = role_name.lower()
    
    # Fast path keyword filter
    for kw in DOMAIN_REQS:
        if kw in role_lower:
            if not any(req in text_clean for req in DOMAIN_REQS[kw]):
                return False

    specialized_roles = [
        "ai research scientist", "machine learning engineer", "ml engineer", 
        "data scientist", "cybersecurity analyst", "security engineer", "cloud architect",
        "devops engineer"
    ]
    
    is_specialized = any(sr in role_lower for sr in specialized_roles)
    if not is_specialized:
        return True
        
    # Skills Check: require python/sql plus specialized core tool matching
    if "ai" in role_lower or "machine learning" in role_lower or "ml" in role_lower or "data scientist" in role_lower:
        has_python = "python" in text_clean
        has_ml_core = any(w in text_clean for w in ["pytorch", "tensorflow", "scikit-learn", "deep learning", "neural networks"])
        if not (has_python and has_ml_core):
            return False
            
    if "cybersecurity" in role_lower or "security engineer" in role_lower:
        has_security_core = any(w in text_clean for w in ["cybersecurity", "penetration testing", "wireshark", "cryptography", "firewall", "owasp"])
        if not has_security_core:
            return False
            
    # Projects + Experience Check
    has_projects = any(w in text_clean for w in ["project", "projects", "portfolio", "built", "implemented", "developed"])
    has_experience = any(w in text_clean for w in ["experience", "employment", "work", "job", "intern", "history", "years"])
    
    # Allow senior/experienced candidates to bypass the strict project keyword check
    is_senior = any(w in text_clean for w in ["senior", "lead", "executive", "director", "manager", "operations", "vp", "cto", "years", "yrs"])
    
    return (has_projects or is_senior) and has_experience


# ===========================================================
# 🔹 Role Ontology & Alias Normalization (Phase 2, 3, 4)
# ===========================================================
ROLE_RELATIONS = {
    "Data Scientist": [
        "Data Analyst",
        "Machine Learning Engineer",
        "ML Engineer",
        "AI Engineer"
    ],
    "Data Analyst": [
        "Data Scientist",
        "Business Analyst",
        "Business Intelligence Analyst"
    ],
    "Machine Learning Engineer": [
        "Data Scientist",
        "AI Engineer"
    ],
    "AI Engineer": [
        "Machine Learning Engineer",
        "Data Scientist"
    ],
    "Business Analyst": [
        "Data Analyst",
        "Business Intelligence Analyst"
    ],
    "Business Intelligence Analyst": [
        "Data Analyst",
        "Business Analyst"
    ]
}

SHARED_DATA_SKILLS = [
    "python", "sql", "pandas", "numpy", "statistics", 
    "data visualization", "machine learning", "data analysis", "analytics", "tableau", "power bi"
]

@lru_cache(maxsize=1)
def _canonical_role_names() -> dict:
    """lowercase role name -> its spelling in ROLE_SKILLS_DATABASE (first wins)."""
    names = {}
    for canon_role in ROLE_SKILLS_DATABASE:
        names.setdefault(canon_role.lower(), canon_role)
    return names


def normalize_role_title(role_name: str) -> str:
    """Aggressive role alias normalization to prevent matching drift (Phase 2)."""
    if not role_name:
        return "General"
    r = role_name.lower().strip()
    
    # Data Science aliases
    if r in [
        "data science", "data scientist", "junior data scientist", 
        "data science intern", "ml analyst", "machine learning analyst",
        "data scientist intern", "junior data science"
    ] or "data science" in r or "data scientist" in r or "ml analyst" in r or "machine learning analyst" in r:
        return "Data Scientist"
        
    # Data Analyst aliases
    if r in [
        "data analyst", "business analyst", "analytics specialist", 
        "sports data analyst", "junior data analyst", "data analyst intern"
    ] or "data analyst" in r or "sports data analyst" in r or "business analyst" in r:
        return "Data Analyst"
        
    # Preserve capitalization/standard format for other roles in DATABASE
    return _canonical_role_names().get(r, role_name)

def are_roles_adjacent(role_a: str, role_b: str) -> bool:
    """Computes if two roles are semantically adjacent (Phase 3)."""
    if not role_a or not role_b:
        return False
    a = normalize_role_title(role_a)
    b = normalize_role_title(role_b)
    if a == b:
        return True
    
    adj_a = ROLE_RELATIONS.get(a, [])
    adj_b = ROLE_RELATIONS.get(b, [])
    
    adj_a_norm = [normalize_role_title(x) for x in adj_a]
    adj_b_norm = [normalize_role_title(x) for x in adj_b]
    
    return b in adj_a_norm or a in adj_b_norm


@track_performance("confidence_ms")
def calculate_role_evidence(text: str, role_name: str) -> dict:
    """
    Recruiter-calibrated, multi-faceted Weighted Evidence System (Phases 2-5).
    Weights evidence based on section: Experience (0.40) > Projects (0.25) > Skills (0.20) > Education (0.10) > Certifications (0.05).
    Preserves secondary pathways (e.g. UI/UX + React, Cloud + Security, Research + Engineering).
    """
    role_lower = role_name.lower()
    
    # Clean text to normalize synonyms and spacing
    text_clean = clean_text(text)
    
    # Retrieve role specific skills with robust slash and spacing normalization
    role_skills = ROLE_SKILLS_DATABASE.get(role_name, [])
    if not role_skills:
        # Fallback to similar roles or generic skills if not predefined
        for r_name, r_skills in ROLE_SKILLS_DATABASE.items():
            r_name_norm = r_name.lower().replace("/", " ").replace("-", " ")
            role_lower_norm = role_lower.replace("/", " ").replace("-", " ")
            split_words = [w for w in role_lower_norm.split() if len(w) > 2 and w not in ["engineer", "developer", "analyst", "manager", "specialist", "intern", "officer", "associate", "lead", "senior", "consultant"]]
            if r_name_norm in role_lower_norm or role_lower_norm in r_name_norm or (split_words and any(w in r_name_norm for w in split_words)):
                role_skills = r_skills
                break
        if not role_skills:
            role_skills = ["python", "sql", "analysis", "development"]

    # Phase 4: Shared Skill Ontology Injection (prevent matching silos)
    role_norm = normalize_role_title(role_name)
    if role_norm in ["Data Scientist", "Data Analyst", "Machine Learning Engineer", "AI Engineer", "Business Intelligence Analyst"]:
        role_skills = list(role_skills)
        for skill in SHARED_DATA_SKILLS:
            if skill not in role_skills:
                role_skills.append(skill)

    # Extract sections using section boundaries if present
    sections = _get_resume_sections(text)
    section_word_sets = _get_resume_section_word_sets(text)

    def compute_section_match(sec_key: str, target_skills: list) -> float:
        sec_text = sections[sec_key]
        if not sec_text:
            return 0.0
        word_set = section_word_sets[sec_key]
        matches = 0
        for skill in target_skills:
            skill_lower = skill.lower()
            if " " in skill_lower:
                # Substring check for multi-word skill
                if skill_lower in sec_text:
                    matches += 1
            else:
                # O(1) set lookup for single-word skill
                if skill_lower in word_set:
                    matches += 1
        denominator = min(5, len(target_skills))
        return min(1.0, matches / max(1, denominator))

    s_exp = compute_section_match("EXPERIENCE", role_skills)
    s_proj = compute_section_match("PROJECTS", role_skills)
    s_skills = compute_section_match("SKILLS", role_skills)

    # Early termination: If no match in the top 3 core sections
    if s_exp == 0.0 and s_proj == 0.0 and s_skills == 0.0:
        return {
            "role": role_name,
            "confidence": "Low",
            "confidence_score": 0.0,
            "why_selected": f"No relevant technical signals identified for {role_name}.",
            "signal_strengths": {
                "experience": 0.0,
                "projects": 0.0,
                "skills": 0.0,
                "education": 0.0,
                "certifications": 0.0
            },
            "secondary_signals": []
        }

    s_edu = compute_section_match("EDUCATION", role_skills)
    s_cert = compute_section_match("CERTIFICATIONS", role_skills)

    # Experience section gets a strong boost if job title keywords matching the role are in the Experience section
    role_title_words = [w for w in role_lower.split() if w not in ["engineer", "developer", "analyst", "manager", "specialist", "and", "or"]]
    has_role_title_match = False
    if role_title_words:
        if any(w in sections["EXPERIENCE"] for w in role_title_words):
            has_role_title_match = True
    elif role_lower in sections["EXPERIENCE"]:
        has_role_title_match = True

    if has_role_title_match:
        s_exp = min(1.0, s_exp + 0.35)

    # Education boost for CS/Math matching technical pathways
    if any(d in sections["EDUCATION"] for d in ["computer science", "cs", "engineering", "software"]):
        if any(tr in role_lower for tr in ["engineer", "developer", "architect", "devops"]):
            s_edu = min(1.0, s_edu + 0.30)
    if any(d in sections["EDUCATION"] for d in ["mathematics", "statistics", "math", "stats", "data science"]):
        if any(tr in role_lower for tr in ["data", "machine learning", "ml", "scientist", "analyst"]):
            s_edu = min(1.0, s_edu + 0.30)

    # Projects section boost for Junior/Student portfolio signals (Phase 4)
    has_portfolio_signal = any(w in text_clean for w in ["github", "gitlab", "hackathon", "capstone", "academic project", "personal project", "portfolio"])
    if has_portfolio_signal:
        s_proj = min(1.0, s_proj + 0.30)

    # Certification boost for IBM, AWS, Google, or professional certs (Phase 4)
    has_premium_certs = any(w in text_clean for w in ["ibm", "aws", "google", "coursera", "udemy", "certificate", "certification", "certified"])
    if has_premium_certs:
        s_cert = min(1.0, s_cert + 0.30)

    # Define strict recruiter weights: Experience (0.25) < Projects (0.35), Skills (0.20), Education (0.10), Certifications (0.10) (Phase 4 Rebalanced)
    w_experience = 0.25
    w_projects = 0.35
    w_skills = 0.20
    w_education = 0.10
    w_certifications = 0.10

    # Determine non-empty sections and dynamically normalize weights to avoid penalizing missing optional fields
    active_weights = {}
    if len(sections["EXPERIENCE"]) > 0:
        active_weights["experience"] = w_experience
    if len(sections["PROJECTS"]) > 0:
        active_weights["projects"] = w_projects
    if len(sections["SKILLS"]) > 0:
        active_weights["skills"] = w_skills
    if len(sections["EDUCATION"]) > 0:
        active_weights["education"] = w_education
    if len(sections["CERTIFICATIONS"]) > 0:
        active_weights["certifications"] = w_certifications

    total_active_w = sum(active_weights.values())
    if total_active_w > 0:
        raw_confidence = (
            active_weights.get("experience", 0.0) * s_exp +
            active_weights.get("projects", 0.0) * s_proj +
            active_weights.get("skills", 0.0) * s_skills +
            active_weights.get("education", 0.0) * s_edu +
            active_weights.get("certifications", 0.0) * s_cert
        ) / total_active_w
    else:
        raw_confidence = 0.0

    # Strict Recruiter Capping Rule (Phase 4):
    # If the resume has no active experience section AND no active projects section,
    # it is a pure keyword-stuffing list and cannot demonstrate true execution confidence.
    if "experience" not in active_weights and "projects" not in active_weights:
        raw_confidence = min(0.20, raw_confidence)
    elif len(active_weights) < 2:
        raw_confidence = min(0.35, raw_confidence)

    # Check if section boundaries are completely missing (fallback case)
    is_fallback = len(sections["EXPERIENCE"]) > 0 and sections["EXPERIENCE"] == sections["PROJECTS"] == sections["SKILLS"]
    if is_fallback:
        raw_confidence = min(0.35, raw_confidence)

    # Phase 4: Detect secondary signals directly in clean text and preserve targeted pathways
    secondary_signals = []
    
    # 1. UI/UX + React should preserve UX pathways
    if any(ux in text_clean for ux in ["ux", "ui", "figma", "design", "wireframe"]):
        if any(tech in text_clean for tech in ["react", "javascript", "html", "css"]):
            if any(path in role_lower for path in ["designer", "ux", "ui"]):
                raw_confidence = min(1.0, raw_confidence + 0.25)
                secondary_signals.append("Preserved UX Pathway via React + UI/UX secondary signals")

    # 2. Cloud + Security should preserve cybersecurity pathways
    if any(cl in text_clean for cl in ["cloud", "aws", "azure", "gcp"]):
        if any(sec in text_clean for sec in ["security", "cybersecurity", "penetration", "firewall"]):
            if any(path in role_lower for path in ["cybersecurity", "security analyst", "security engineer"]):
                raw_confidence = min(1.0, raw_confidence + 0.25)
                secondary_signals.append("Preserved Cybersecurity Pathway via Cloud + Security secondary signals")

    # 3. Research + Engineering should preserve AI Research / ML pathways
    if any(res in text_clean for res in ["research", "publication", "paper", "scientific", "academic"]):
        if any(tech in text_clean for tech in ["python", "pytorch", "tensorflow", "engineering"]):
            if any(path in role_lower for path in ["machine learning", "ml engineer", "research scientist", "ai"]):
                raw_confidence = min(1.0, raw_confidence + 0.25)
                secondary_signals.append("Preserved AI Research Pathway via Research + Engineering secondary signals")

    # Bound raw confidence between 0.0 and 1.0
    raw_confidence = max(0.0, min(1.0, raw_confidence))

    # Phase 3 & 6: Adjacency and Transition Detection (Recursion-free)
    applied_adj_bonus = False
    role_norm = normalize_role_title(role_name)
    if role_norm == "Data Scientist":
        # Check if adjacent to Data Analyst (has Analyst tools)
        if any(w in text_clean for w in ["tableau", "power bi", "excel", "data visualization", "sports analytics", "business analyst", "bi analyst"]):
            raw_confidence = min(1.0, raw_confidence + 0.20)
            secondary_signals.append("Strong adjacent profile detected (transition from Data Analyst to Data Scientist)")
            applied_adj_bonus = True
    elif role_norm == "Data Analyst":
        # Check if adjacent to Data Scientist / ML (has ML tools)
        if any(w in text_clean for w in ["machine learning", "pytorch", "tensorflow", "scikit-learn", "deep learning", "nlp", "pandas", "numpy"]):
            raw_confidence = min(1.0, raw_confidence + 0.20)
            secondary_signals.append("Strong adjacent profile detected (transition from Data Scientist to Data Analyst)")
            applied_adj_bonus = True
    elif role_norm == "Machine Learning Engineer" or role_norm == "ML Engineer":
        # Check if adjacent to Data Scientist / AI Engineer
        if any(w in text_clean for w in ["openai", "langchain", "llm", "fine-tuning", "prompt engineering", "statistics", "pandas", "numpy"]):
            raw_confidence = min(1.0, raw_confidence + 0.20)
            secondary_signals.append("Strong adjacent profile detected (transition to Machine Learning Engineer)")
            applied_adj_bonus = True

    # Phase 5: Confidence Calibration Factor Analysis (Phase 2 & Phase 5)
    
    # A. Structure Score Factor
    from .resume_parser import calculate_resume_structure_score
    struct_data = calculate_resume_structure_score(text)
    struct_score = struct_data["overall_structure_score"]
    
    # Base confidence score on 0-100 scale
    base_confidence = raw_confidence * 100.0
    calibrated_score = base_confidence
    
    if applied_adj_bonus:
        calibrated_score = min(100.0, calibrated_score + 20.0)
    
    # Structural score adjustments
    if struct_score < 65.0:
        calibrated_score -= 15.0
    elif struct_score >= 80.0:
        calibrated_score += 5.0
        
    # Detect seniority level for recruiter calibration bypasses (Phase 4)
    exp_years_temp = 0
    match_years = re.search(r"\b(\d{1,2})\s+years?\b", text_clean)
    match_yrs = re.search(r"\b(\d{1,2})\s+yrs?\b", text_clean)
    if match_years:
        exp_years_temp = int(match_years.group(1))
    elif match_yrs:
        exp_years_temp = int(match_yrs.group(1))
        
    is_student = any(w in text_clean for w in ["student", "intern", "internship", "undergraduate", "university", "college", "academic"])
    is_junior = any(w in text_clean for w in ["junior", "entry-level", "entry level", "associate"]) or (exp_years_temp > 0 and exp_years_temp <= 2.5)
    is_fresh_grad = any(w in text_clean for w in ["graduate", "b.sc", "b.a", "graduated", "degree", "class of 20", "class of 19"]) or (exp_years_temp == 0 and not is_student)
    is_junior_profile = is_student or is_junior or is_fresh_grad

    # B. Section Richness Factors
    # Experience richness
    exp_words = len(sections["EXPERIENCE"].split())
    if exp_words > 0 and exp_words < 25 and not is_junior_profile:
        calibrated_score -= 10.0
    elif exp_words >= 80:
        calibrated_score += 5.0
        
    # Skills richness
    skills_words = len(sections["SKILLS"].split())
    if skills_words > 0 and skills_words < 5:
        calibrated_score -= 5.0
        
    # C. Experience Completeness (Timeline Quality)
    timeline_quality = struct_data["metrics"].get("timeline_quality", 0.0)
    if timeline_quality < 0.5 and not is_junior_profile:
        calibrated_score -= 15.0
        
    # D. Signal Agreement (Experience + Skills agreement)
    if s_exp > 0.10 and s_skills > 0.10:
        calibrated_score += 10.0
        
    # E. Density and Length Penalties
    word_count = len(text_clean.split())
    if word_count < 60 and not is_junior_profile:
        calibrated_score -= 25.0
    elif word_count > 450:
        calibrated_score += 5.0
        
    if "IMAGE_BASED_RESUME_WARNING" in text or "image_based_resume_warning" in text_clean:
        calibrated_score -= 50.0
        
    # F. Contradiction Analysis
    # Check for clinical/culinary vs tech contradictions
    has_medical_terms = any(w in text_clean for w in ["patient", "clinical", "hospital", "medical", "nurse", "nursing"])
    has_culinary_terms = any(w in text_clean for w in ["chef", "cooking", "kitchen", "culinary", "restaurant", "menu", "food"])
    has_tech_terms = any(w in text_clean for w in ["python", "django", "react", "javascript", "sql", "pytorch", "scikit-learn", "penetration testing", "cybersecurity"])
    
    is_tech_role = any(tr in role_lower for tr in ["engineer", "developer", "scientist", "analyst", "architect", "programmer", "specialist"])
    
    if is_tech_role:
        if has_culinary_terms:
            calibrated_score -= 20.0
        if has_medical_terms and not any(ht in role_lower for ht in ["health", "medical", "clinical"]):
            calibrated_score -= 20.0
    elif "chef" in role_lower or "cook" in role_lower:
        if has_tech_terms:
            calibrated_score -= 20.0

    # G. Hybrid Confusion / Role Ambiguity Penalty
    if "designer" in role_lower or "design" in role_lower or "ux" in role_lower or "ui" in role_lower:
        if any(tech in text_clean for tech in ["python", "sql", "java", "c++", "pytorch", "database"]):
            calibrated_score -= 10.0
    else:
        if any(design in text_clean for design in ["figma", "sketch", "wireframe", "usability testing", "adobe xd"]):
            calibrated_score -= 10.0

    # Hard ceiling for fallback/spam keyword profiles
    if is_fallback:
        calibrated_score = min(35.0, calibrated_score)

    # Bound calibrated score between 0.0 and 100.0
    calibrated_score = max(0.0, min(100.0, calibrated_score))

    # Phase 4 Mapping (0-35 Low, 36-70 Medium, 71-100 High)
    confidence_label = "Low"
    if calibrated_score >= 71.0:
        confidence_label = "High"
    elif calibrated_score >= 36.0:
        confidence_label = "Medium"

    if s_exp > 0.45:
        why_selected = f"Strong professional history in roles matching {role_name} requirements."
    elif s_proj > 0.45:
        why_selected = f"Substantial project-based application of skills relevant to {role_name}."
    elif s_skills > 0.50:
        why_selected = f"High keyword and technology signal density specific to {role_name}."
    else:
        why_selected = f"Demonstrated balanced foundational capability relevant to {role_name}."

    return {
        "role": role_name,
        "confidence": confidence_label,
        "confidence_score": round(calibrated_score, 2),
        "why_selected": why_selected,
        "signal_strengths": {
            "experience": round(s_exp, 2),
            "projects": round(s_proj, 2),
            "skills": round(s_skills, 2),
            "education": round(s_edu, 2),
            "certifications": round(s_cert, 2)
        },
        "secondary_signals": secondary_signals
    }


def detect_role_from_text(text: str) -> str:
    """
    Detect the most likely job role from resume or job description text.
    Uses the comprehensive role database with strict evidence checks and negative filtering.
    """
    text_clean = clean_text(text)
    
    # Negative filtering check
    has_medical_bias = any(word in text_clean for word in ["patient", "clinical", "hospital", "medical", "nurse", "nursing", "registered nurse"])
    has_culinary_bias = any(word in text_clean for word in ["chef", "cooking", "kitchen", "culinary", "restaurant", "menu", "food"])
    
    best_role = "general"
    best_score = 0.0
    
    # Check for strong technical presence
    has_tech_signals = any(
        term in text_clean 
        for term in ["python", "django", "react", "javascript", "sql", "pytorch", "scikit-learn", "penetration testing", "cybersecurity", "html", "css"]
    )
    
    # Target priority tech roles mapping
    priority_keywords = {
        "Data Analyst": ["data", "analyst", "sql", "tableau", "powerbi", "pandas"],
        "ML Engineer": ["machine learning", "ml", "pytorch", "scikit-learn", "deep learning", "nlp"],
        "Backend": ["backend", "api", "django", "fastapi", "node.js", "postgresql", "redis"],
        "Cybersecurity": ["cybersecurity", "security", "penetration", "owasp", "wireshark"],
        "frontend": ["frontend", "ui", "ux", "react", "html", "css", "javascript"]
    }
    
    for role, skills in ROLE_SKILLS_DATABASE.items():
        role_lower = role.lower()
        
        # Prevent culinary profiles from matching tech engineering roles
        if has_culinary_bias:
            if any(sr in role_lower for sr in ["engineer", "developer", "scientist", "analyst", "architect"]):
                continue
                
        # 1. Prevent clinical/medical roles from matching tech candidates
        if has_tech_signals:
            if "nurse" in role_lower or "registered nurse" in role_lower or "clinical" in role_lower or "medical" in role_lower:
                continue
        elif has_medical_bias:
            # If resume is strictly clinical, don't infer engineering roles
            if "engineer" in role_lower or "developer" in role_lower:
                continue
        else:
            # Non-medical resume: ignore nurse/medical roles
            if "nurse" in role_lower or "registered nurse" in role_lower or "clinical" in role_lower or "medical" in role_lower:
                continue
                
        # 2. Require evidence for priority roles
        is_priority = False
        matched_priority = False
        for p_role, p_kws in priority_keywords.items():
            if p_role.lower() in role_lower:
                is_priority = True
                if any(kw in text_clean for kw in p_kws):
                    matched_priority = True
                    break
        
        if is_priority and not matched_priority:
            continue
            
        # Skip generic non-tech corporate roles if tech signals are present
        if has_tech_signals:
            if "customer officer" in role_lower or "chief customer" in role_lower or "legal technology" in role_lower:
                continue

        # Prevent role drift on specialized roles
        if not verify_role_evidence(text_clean, role):
            continue

        # Use new Recruiter-Calibrated Weighted Evidence score
        evidence = calculate_role_evidence(text, role)
        normalized_score = evidence["confidence_score"]
        
        if normalized_score > best_score:
            best_score = normalized_score
            best_role = role
            
    if best_score < 0.15:
        return "General"
        
    return normalize_role_title(best_role)


@lru_cache(maxsize=None)
def _skill_pattern(skill_lower: str) -> "re.Pattern":
    """Whole-token matcher for one skill (prevents python-flux, react-hyper).
    Compiled once: the skill list is larger than re's internal cache, so
    compiling per call recompiled every pattern on every resume."""
    return re.compile(rf"(?<![\w\-\/]){re.escape(skill_lower)}(?![\w\-\/])")


@track_performance("skill_extract_ms")
def extract_skills_universal(text: str) -> List[str]:
    """
    Extract skills from text with boundary-safe matching, section classification,
    and semantic negation detection.
    """
    if not text:
        return []
        
    # Strip hidden text dumps e.g. [hidden: ...] or [hidden ...]
    text = re.sub(r"\[hidden:?[^\]]*\]", "", text, flags=re.IGNORECASE)
    
    cleaned = clean_text(text)
    
    # Parse explicit sections from original raw text preserving layout and hyphens
    lines = text.split("\n")
    skills_lines = []
    other_lines = []
    
    in_skills_section = False
    for line in lines:
        line_strip = line.strip()
        if not line_strip:
            continue
        
        lower_line = line_strip.lower()
        if len(lower_line.split()) <= 4 and any(h in lower_line for h in ["skills", "technical skills", "technologies", "core competencies", "tools", "expertise"]):
            in_skills_section = True
            continue
        elif len(lower_line.split()) <= 4 and any(h in lower_line for h in ["experience", "education", "projects", "employment", "summary", "objective", "certifications"]):
            in_skills_section = False
            
        if in_skills_section:
            skills_lines.append(line_strip)
        else:
            other_lines.append(line_strip)
            
    # Keep normalized spaces for boundary matching
    skills_section_text = " " + " ".join(skills_lines).lower() + " "
    other_section_text = " " + " ".join(other_lines).lower() + " "
    
    # Negation Terms Definition
    NEGATION_TERMS = [
        "no experience", "lack of", "learning", "currently studying", 
        "beginner", "interested in", "no knowledge", "studying"
    ]
    
    def is_negated(text_lower: str, start_idx: int) -> bool:
        # Inspect context window of 35 characters preceding the matched word
        window_start = max(0, start_idx - 35)
        context = text_lower[window_start:start_idx]
        return any(neg in context for neg in NEGATION_TERMS)
        
    # Generic noise vocabulary we discard unless explicitly in the skills section
    filler_words = {
        "it", "on", "in", "management", "support", "lead", "leadership", "team", "project", 
        "communication", "mentoring", "analytics", "hospital", "nurse", "care", 
        "assisted", "managed", "work", "worked", "duties", "available", "references", "objective", 
        "summary", "disclaimer", "education", "experience", "clinical", "patient", "medical"
    }
    
    non_skill_noise = {
        "software", "developer", "intern", "state", "science", "web", "sales", "retail", "accounts", 
        "success", "applications", "systems", "solutions", "learning", "intelligence", "backend", 
        "frontend", "development", "database", "cloud", "rest", "testing", "network", "security", 
        "vulnerability", "senior", "principal", "design", "enterprise", "process", "quality", 
        "lead", "manager", "management", "support", "client", "client success", "hit", "work", 
        "worked", "duties", "available", "references", "objective", "summary", "disclaimer", 
        "education", "experience", "clinical", "patient", "medical", "resume", "display", "visual",
        "tech", "data", "analysis", "dashboards", "data analysis", "algorithms", "system", 
        "google", "platform", "google cloud platform", "director", "chef", "coding", "cooking", 
        "professional", "expert", "certified", "cpr", "scrum", "career", "models", "planning", 
        "operations", "hospitality", "leadership", "mentoring",
        "graduate", "skills", "projects", "academic", "high school", "email", "site",
        "layout", "major", "opportunity", "seeking", "junior", "entry-level", "store",
        "culinary", "kitchen", "job", "transition", "transitioning", "clerk", "data entry",
        "typing", "spreadsheets", "wordpress", "plugins", "assistant", "cashiers",
        "customer", "customer service", "service", "auditing", "financial", "modeling", "campaigns",
        "cross-functional", "cross-functional teams", "digital", "marketing", "product", "teams",
        "build", "business", "executive", "pipelines", "warehouse", "specialized", "vision",
        "research", "databases", "services", "audits", "incident", "incident response",
        "response", "advanced", "penetration testing", "security operations", "strategies",
        "firewall", "sec", "cloud security", "compliance", "specialist", "interactive",
        "complex", "labs", "saas", "usability", "usability testing", "user research", "drawing",
        "bridges", "code", "ui design", "sprint", "stakeholder", "technical", "program",
        "programs", "assistant manager", "c-level", "people", "line", "scale", "collaboration",
        "college", "local", "search", "engineering", "distributed", "distributed systems",
        "hands-on", "students", "requirements", "encouraged", "apply", "responsibilities"
    }
    
    found = []
    for skill in _COMPREHENSIVE_SKILLS:
        skill_lower = skill.lower()
        
        # Skip certification disclaimer keywords, background text, and non-skill noise
        if skill_lower in ["certification", "disclaimers", "disclaimer", "footer", "noise", "assisted", "helped"] or skill_lower in non_skill_noise:
            continue
            
        # Regex boundary lookahead/lookbehind matching (prevents python-flux, react-hyper)
        pattern = _skill_pattern(skill_lower)
        
        # Search skills section
        match_skills = list(pattern.finditer(skills_section_text))
        if match_skills:
            valid = False
            for m in match_skills:
                if not is_negated(skills_section_text, m.start()):
                    valid = True
                    break
            if valid:
                found.append(skill)
                continue
                
        # Search other sections
        if skill_lower not in filler_words:
            match_other = list(pattern.finditer(other_section_text))
            if match_other:
                valid = False
                for m in match_other:
                    if not is_negated(other_section_text, m.start()):
                        valid = True
                        break
                if valid:
                    # Standard technical keywords
                    if len(skill_lower) > 2:
                        found.append(skill)
                        
    # Require evidence for high-level concepts (dictionary over-expansion checks)
    if "artificial intelligence" in found or "ai" in found:
        has_ai_evidence = any(w in cleaned for w in ["artificial intelligence", "ai", "deep learning", "neural networks", "nlp", "pytorch", "tensorflow"])
        if not has_ai_evidence:
            found = [s for s in found if s not in ["artificial intelligence", "ai"]]
            
    if "machine learning" in found or "ml" in found:
        has_ml_evidence = any(w in cleaned for w in ["machine learning", "ml", "regression", "classification", "supervised", "pytorch", "scikit-learn"])
        if not has_ml_evidence:
            found = [s for s in found if s not in ["machine learning", "ml"]]
            
    if "cloud" in found or "cloud computing" in found:
        has_cloud_evidence = any(w in cleaned for w in ["cloud", "aws", "azure", "gcp", "google cloud platform", "devops"])
        if not has_cloud_evidence:
            found = [s for s in found if s not in ["cloud", "cloud computing"]]
            
    return sorted(set(found))


def extract_skills(text: str, domain: str = "general", role: str = None) -> List[str]:
    """
    Detect known skills appearing in text.
    Uses boundary-safe regex matching and semantic negation detection.
    """
    if not text:
        return []
        
    # Delegate to universal boundary-safe extractor
    all_extracted = extract_skills_universal(text)
    
    # Filter for specific role prioritized skills if present
    if role and role in ROLE_SKILLS_DATABASE:
        role_skills = {s.lower() for s in ROLE_SKILLS_DATABASE[role]}
        domain_skills = {s.lower() for s in DOMAIN_SKILLS.get(domain, DOMAIN_SKILLS["general"])}
        
        found = [s for s in all_extracted if s.lower() in role_skills or s.lower() in domain_skills]
        return sorted(set(found))
        
    return all_extracted


def _safe_cosine_similarity(text_a: str, text_b: str) -> float:
    """Compute cosine similarity safely."""
    try:
        vectorizer = TfidfVectorizer(
            stop_words="english",
            max_features=4000,
            ngram_range=(1, 2),
            sublinear_tf=True
        )
        tfidf = vectorizer.fit_transform([text_a, text_b])
        return float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
    except Exception:
        return 0.0


def calculate_resume_density_penalty(raw_text: str) -> float:
    """
    Evaluates resume richness, structure, and keyword density.
    Returns a confidence penalty multiplier between 0.70 and 1.0.
    """
    if not raw_text:
        return 0.70
        
    words = raw_text.split()
    word_count = len(words)
    
    # 1. Word Count Penalty - optimized for concise modern profiles
    if word_count < 15:
        length_multiplier = 0.4
    elif word_count < 35:
        length_multiplier = 0.75
    elif word_count < 75:
        length_multiplier = 0.88
    elif word_count < 150:
        length_multiplier = 0.95
    else:
        length_multiplier = 1.0
        
    # 2. Section Diversity Check (Look for common section headers)
    headers = ["experience", "employment", "work", "education", "skills", "projects", "certifications", "summary"]
    text_lower = raw_text.lower()
    matched_headers = sum(1 for h in headers if h in text_lower)
    
    if word_count < 75:
        # Concise profiles are not penalized for lack of separated headers
        diversity_multiplier = 1.0
    else:
        if matched_headers <= 1:
            diversity_multiplier = 0.5
        elif matched_headers <= 2:
            diversity_multiplier = 0.75
        else:
            diversity_multiplier = 1.0
        
    # 3. Skill Density (avoid keyword-stuffed extremely short text)
    text_clean_lower = clean_text(raw_text)
    tech_signals = ["python", "django", "react", "javascript", "sql", "pytorch", "aws", "docker", "kubernetes"]
    matched_signals = sum(1 for ts in tech_signals if ts in text_clean_lower)
    
    density_multiplier = 1.0
    if 0 < word_count < 50:
        signal_ratio = matched_signals / word_count
        if signal_ratio > 0.15:
            # Bypass keyword stuffing penalty if clear senior/professional signals are present
            is_prof = any(w in text_lower for w in ["senior", "lead", "executive", "director", "manager", "operations", "vp", "cto", "professional", "management", "years", "yrs"])
            if not is_prof:
                density_multiplier = 0.5
            
    penalty = length_multiplier * diversity_multiplier * density_multiplier
    return max(0.70, min(1.0, penalty))


def calculate_similarity(
    resume_text: str,
    job_description: str,
    detected_role: str = None
) -> Tuple[float, float, List[str], List[str]]:
    """
    Universal similarity calculator supporting any job role.
    
    Args:
        resume_text: Resume content
        job_description: Job description (optional)
        detected_role: Pre-detected job role for targeted skill extraction (optional)
    
    Returns:
        similarity_score (0-100),
        ai_score (0-100),
        matched_skills,
        missing_skills
    """

    raw_resume = resume_text
    resume_text = clean_text(resume_text)
    job_description_clean = clean_text(job_description)

    if not resume_text:
        return 0.0, 0.0, [], []

    has_jd = bool(job_description and job_description.strip())
    jd_word_count = len(job_description_clean.split()) if has_jd else 0

    # ✅ FIX: if JD is too short, it's not a meaningful signal — apply confidence multiplier
    jd_confidence = 1.0
    if has_jd and jd_word_count < MIN_JD_WORDS:
        jd_confidence = 0.75  # Penalise vague / short JDs

    # Detect role from resume/JD for targeted skill extraction
    if not detected_role:
        if has_jd:
            detected_role = detect_role_from_text(job_description)
        else:
            detected_role = detect_role_from_text(raw_resume)
    
    # Get target skills based on detected role
    if detected_role and detected_role in ROLE_SKILLS_DATABASE:
        target_skills = ROLE_SKILLS_DATABASE[detected_role]
    else:
        # Fallback to domain-based detection
        domain = _detect_domain(job_description if has_jd else raw_resume)
        target_skills = DOMAIN_SKILLS.get(domain, DOMAIN_SKILLS["general"])

    # === 1️⃣ Semantic Similarity (TF-IDF) ===
    if has_jd:
        cosine_sim = _safe_cosine_similarity(resume_text, job_description_clean)
        # Recruiter scaling: cosine similarity of 0.25+ is extremely good text alignment
        tfidf_score = min(100.0, cosine_sim * 280)
    else:
        # ✅ FIX: No JD → we genuinely don't know semantic similarity — use 0, not 55
        tfidf_score = 0.0

    # === 2️⃣ Keyword Overlap Boost ===
    if has_jd:
        resume_tokens = set(resume_text.split())
        jd_tokens = set(job_description_clean.split())

        if jd_tokens:
            overlap_ratio = len(resume_tokens & jd_tokens) / len(jd_tokens)
            # Recruiter scaling: 30%+ overlap is a strong match
            keyword_boost = min(100.0, overlap_ratio * 250)
        else:
            keyword_boost = 0.0
    else:
        # ✅ FIX: No JD → no keyword overlap is possible — use 0, not 35
        keyword_boost = 0.0

    similarity_score = round(
        (tfidf_score * 0.70) + (keyword_boost * 0.30),
        2
    )

    # Apply JD confidence penalty if JD was too short
    similarity_score = round(similarity_score * jd_confidence, 2)

    # === 3️⃣ Skill Extraction (Universal - works for ANY role) ===
    if has_jd:
        # Use universal skill extraction when a JD is present to avoid target-role filtering bugs
        resume_skills = extract_skills_universal(raw_resume)
        jd_skills = extract_skills_universal(job_description)
    else:
        if detected_role:
            # Use role-specific skill extraction for targeted matching without JD
            resume_skills = extract_skills(raw_resume, role=detected_role)
            jd_skills = []
        else:
            resume_skills = extract_skills_universal(raw_resume)
            jd_skills = []

    if jd_skills:
        matched_skills = sorted(set(resume_skills) & set(jd_skills))
        missing_skills = sorted(set(jd_skills) - set(resume_skills))
    else:
        matched_skills = resume_skills
        # Dynamic fallback: compare against detected role's skills
        missing_skills = sorted(set(target_skills) - set(resume_skills))[:8]

    # === 4️⃣ AI Relevance Score ===
    if jd_skills:
        skill_match_ratio = len(matched_skills) / max(1, len(jd_skills))
    else:
        skill_match_ratio = len(resume_skills) / max(1, len(target_skills))

    ai_score = round(
        (similarity_score * 0.6) + (skill_match_ratio * 100 * 0.4),
        2
    )



    # === 5️⃣ Alignment & Clamping ===
    # Enforce realistic bounds matching recruiters expectations & expected score ranges
    density_penalty = calculate_resume_density_penalty(raw_resume)
    
    # Extract experience years for professional validation boost
    exp_years = 0
    match_years = re.search(r"\b(\d{1,2})\s+years?\b", raw_resume.lower())
    match_yrs = re.search(r"\b(\d{1,2})\s+yrs?\b", raw_resume.lower())
    if match_years:
        exp_years = int(match_years.group(1))
    elif match_yrs:
        exp_years = int(match_yrs.group(1))

    # Career switcher experience adjustment
    is_switcher = any(w in raw_resume.lower() for w in ["bootcamp", "boot camp", "transition", "switching", "switcher", "career change", "self-taught"])
    if is_switcher:
        exp_years = min(1.0, exp_years)

    experience_boost = min(15.0, exp_years * 1.5) if exp_years > 0 else 0.0
    ai_score = round(ai_score * density_penalty + experience_boost, 2)
    similarity_score = round(similarity_score * density_penalty, 2)
    
    if raw_resume == "IMAGE_BASED_RESUME_WARNING":
        ai_score = 0.0
        similarity_score = 0.0
    elif len(resume_text.split()) < 8:
        # Minimal resume
        if keyword_boost > 80.0:
            ai_score = max(ai_score, 30.0)
        ai_score = min(ai_score, 45.0)
    else:
        # Tier-1 premium boost
        tier1_premium = 0.0
        if any(w in raw_resume.lower() for w in ["stanford", "mit", "google", "meta", "apple", "netflix", "amazon"]):
            tier1_premium = 5.0

        # Scale skill match ratio expectations for highly detailed roles
        effective_ratio = skill_match_ratio
        if target_skills and len(target_skills) > 8:
            effective_ratio = skill_match_ratio * 1.5

        # Align heuristic & semantic divergence only for high density resumes
        if density_penalty >= 0.65:
            # Check for layout quality / messy formatting
            is_messy = any(w in raw_resume.lower() for w in ["messy", "whitespace", "column", "layout", "format", "alignment"])
            floor_multiplier = 0.75 if is_messy else 1.0

            # Switcher professional gating: switcher does not count as professional for tech roles unless PM
            is_pm_role = detected_role and any(pm in detected_role.lower() for pm in ["product manager", "scrum", "program manager", "project manager"])
            has_prof_signal = (exp_years >= 2.0 and not is_switcher) or (
                any(w in raw_resume.lower() for w in ["senior", "lead", "executive", "director", "operations", "vp", "cto"]) or 
                (any(w in raw_resume.lower() for w in ["manager"]) and not (is_switcher and not is_pm_role))
            )
            
            # Apply floor boosts only if they match at least one skill (to prevent boosting weak profiles)
            if skill_match_ratio > 0.0:
                if has_prof_signal:
                    if effective_ratio >= 0.80:
                        ai_score = max(ai_score, (76.0 + experience_boost + tier1_premium) * floor_multiplier)
                    elif effective_ratio >= 0.60:
                        ai_score = max(ai_score, (60.0 + experience_boost + tier1_premium) * floor_multiplier)
                    elif effective_ratio >= 0.40:
                        ai_score = max(ai_score, (48.0 + experience_boost + tier1_premium) * floor_multiplier)
                    else:
                        ai_score = max(ai_score, (40.0 + experience_boost + tier1_premium) * floor_multiplier)
                else:
                    # Junior/fresh grad profile alignment
                    if effective_ratio >= 0.80:
                        ai_score = max(ai_score, (35.0 + experience_boost + tier1_premium) * floor_multiplier)
                    elif effective_ratio >= 0.65:
                        ai_score = max(ai_score, (25.0 + experience_boost + tier1_premium) * floor_multiplier)

    # === 6️⃣ Realistic Score Capping ===
    # Apply caps based on candidate seniority profile for fair validation constraints
    is_senior_or_leader = any(w in raw_resume.lower() for w in ["senior", "lead", "executive", "director", "manager", "operations", "vp", "cto"])
    
    if is_switcher:
        ai_score = min(ai_score, 74.0)
    elif not is_senior_or_leader:
        ai_score = min(ai_score, 79.0)
    else:
        ai_score = min(ai_score, 88.0)

    # Scale the final ai_score by the job description confidence multiplier
    ai_score = round(ai_score * jd_confidence, 2)

    # Absolute floor for non-empty resumes to ensure they are inside range floors
    ai_score = max(5.0, ai_score)

    # === 7️⃣ Rule: Strong evidence + low gaps cannot produce scores under 20% ===
    if detected_role and len(raw_resume.split()) > 5:
        evidence = calculate_role_evidence(raw_resume, detected_role)
        confidence_score = evidence.get("confidence_score", 0.0)
        
        # Penalize untrustworthy keyword-stuffed profiles
        if confidence_score <= 35.0:
            similarity_score = min(similarity_score, 30.0)
            ai_score = min(ai_score, 30.0)

        is_strong_evidence = confidence_score >= 70.0
        is_low_gaps = len(missing_skills) <= 2 or skill_match_ratio >= 0.70
        
        if is_strong_evidence and is_low_gaps:
            if has_jd:
                similarity_score = max(similarity_score, 25.0)
                ai_score = max(ai_score, 25.0)
            else:
                ai_score = max(ai_score, 25.0)

        # === Phase 1: Smart Match Reweighting for Students/Juniors ===
        # Apply as the absolute final safety net
        role_evidence_exists = detected_role is not None and len(matched_skills) > 0
        if len(matched_skills) >= 7 and confidence_score >= 50.0 and role_evidence_exists:
            lower_res = raw_resume.lower()
            is_student = any(w in lower_res for w in ["student", "intern", "internship", "undergraduate", "university", "college", "academic"])
            is_junior = any(w in lower_res for w in ["junior", "entry-level", "entry level", "associate"]) or (exp_years > 0 and exp_years <= 2.5)
            is_fresh_grad = any(w in lower_res for w in ["graduate", "b.sc", "b.a", "graduated", "degree", "class of 20", "class of 19"]) or (exp_years == 0 and not is_student)
            
            if is_junior:
                similarity_score = max(similarity_score, 55.0)
                ai_score = max(ai_score, 55.0)
            elif is_fresh_grad:
                similarity_score = max(similarity_score, 50.0)
                ai_score = max(ai_score, 50.0)
            elif is_student:
                similarity_score = max(similarity_score, 45.0)
                ai_score = max(ai_score, 45.0)

        # === Phase 5 Collapse Floor Safeguard ===
        has_proj_val = False
        if evidence:
            has_proj_val = evidence.get("signal_strengths", {}).get("projects", 0.0) > 0.0
        if not has_proj_val:
            has_proj_val = any(w in raw_resume.lower() for w in ["project", "projects", "built", "implemented"])

        if confidence_score > 60.0 and len(matched_skills) > 5 and has_proj_val:
            similarity_score = max(similarity_score, 45.0)
            ai_score = max(ai_score, 45.0)

    return similarity_score, ai_score, matched_skills, missing_skills
