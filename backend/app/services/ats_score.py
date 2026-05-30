import re
from typing import List, Set

# =========================================
# ATS Scoring Engine v4.0 — Recruiter-Calibrated (Deflated)
# =========================================

SECTION_SYNONYMS = {
    "education": [
        "education", "academic background", "qualification", "qualifications",
        "educational details", "academics"
    ],
    "experience": [
        "experience", "work history", "employment", "internship",
        "professional experience", "work experience"
    ],
    "projects": [
        "projects", "academic projects", "personal projects",
        "key projects", "project experience"
    ],
    "skills": [
        "skills", "technical skills", "core strengths",
        "expertise", "technical expertise"
    ],
    "certifications": [
        "certifications", "courses", "training",
        "licenses", "professional certifications"
    ],
    "summary": [
        "summary", "profile", "about me",
        "objective", "career objective", "professional summary"
    ],
    "achievements": [
        "achievements", "awards", "recognition",
        "accomplishments", "honors"
    ],
    "extracurricular": [
        "extracurricular", "activities", "leadership",
        "responsibilities", "positions of responsibility"
    ]
}

TECH_TERMS = [
    # Languages
    "python", "java", "c++", "c#", "go", "rust", "kotlin", "swift",
    "javascript", "typescript", "bash",

    # Data / ML
    "machine learning", "deep learning", "data science", "data analysis",
    "nlp", "computer vision", "statistics", "probability",
    "tensorflow", "keras", "pytorch", "scikit-learn",
    "pandas", "numpy", "matplotlib", "seaborn",

    # Backend / APIs
    "flask", "django", "fastapi", "spring boot",
    "node.js", "express", "rest api", "graphql",

    # Frontend
    "react", "angular", "vue", "next.js",
    "html", "css", "bootstrap", "tailwind",

    # Databases
    "sql", "mysql", "postgresql", "mongodb",
    "redis", "sqlite", "nosql",

    # Cloud / DevOps
    "aws", "azure", "gcp", "google cloud",
    "docker", "kubernetes", "terraform",
    "ci/cd", "jenkins", "linux",

    # Tools & Practices
    "git", "github", "jira", "agile", "scrum",
    "data structures", "algorithms", "system design"
]

def _detect_role(text: str) -> str:
    """Heuristic role classifier to select dynamic tech threshold."""
    t = text.lower()
    if any(k in t for k in ["data science", "data scientist", "data analyst", "data analysis", "analytics"]):
        return "Data Analyst"
    if any(k in t for k in ["machine learning", "deep learning", "nlp", "ml engineer", "computer vision"]):
        return "ML Engineer"
    if any(k in t for k in ["cybersecurity", "cyber security", "security analyst", "pentest", "penetration", "infosec"]):
        return "Cybersecurity"
    if any(k in t for k in ["backend", "backend developer", "backend engineer", "database developer", "database engineer"]):
        return "Backend"
    return "default"

def get_role_threshold(role: str) -> int:
    thresholds = {
        "Data Analyst": 14,
        "ML Engineer": 16,
        "Cybersecurity": 12,
        "Backend": 18,
        "default": 22
    }
    return thresholds.get(role, 22)

STOPWORDS = set([
    # English fillers
    "the", "a", "an", "is", "are", "was", "were", "to", "for", "and",
    "in", "on", "of", "with", "by", "this", "that", "from", "as", "at",
    "it", "its", "be", "been", "am", "or", "about", "into", "out",
    "up", "down", "then", "than", "over", "under", "again", "once",

    # Resume fluff
    "responsible", "worked", "working", "knowledge", "ability",
    "strong", "excellent", "good", "basic", "various", "multiple",
    "hands-on", "familiar", "experience", "experiences",

    # Verbs (non-signal)
    "using", "used", "developed", "built", "designed",
    "implemented", "created", "managed", "handled"
])


# ===================================================
# 🔹 Helpers
# ===================================================
def _clean(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s\+\#\.]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def _get_ngrams(tokens: List[str], n: int) -> List[str]:
    return [" ".join(tokens[i:i + n]) for i in range(len(tokens) - n + 1)]


def extract_keywords(text: str) -> Set[str]:
    cleaned = _clean(text)
    tokens = [w for w in cleaned.split() if w not in STOPWORDS and len(w) > 2]

    keywords = set(tokens)
    keywords.update(_get_ngrams(tokens, 2))
    keywords.update(_get_ngrams(tokens, 3))

    return keywords


def _fuzzy_match(term: str, keyword_set: Set[str]) -> bool:
    """
    Conservative fuzzy match to reduce false positives.
    Only exact match or clear substring — strict to avoid noise.
    """
    term = term.lower()

    for kw in keyword_set:
        if term == kw:
            return True
        # Only count substring if the longer string is clearly wrapping the term
        if len(term) > 5 and len(kw) > 5 and (term in kw or kw in term):
            return True

    return False


# ===================================================
# 🔹 ATS Score
# ===================================================
def calculate_ats_score(resume_text: str, job_description: str = "") -> float:
    """
    Calibrated ATS scorer. Score is honest — no artificial inflation.
    Without a JD, maximum output is capped at 70 (confidence is low).
    With a JD, maximum output is capped at 88 (no resume is "perfect").
    """
    weights = {
        "structure": 0.20,
        "keywords": 0.35,
        "tech": 0.30,
        "formatting": 0.10,
        "baseline": 0.05,
    }

    score = 0.0
    cleaned_resume = _clean(resume_text)
    has_jd = bool(job_description and job_description.strip())

    # === 1️⃣ Structure ===
    section_hits = sum(
        1 for variants in SECTION_SYNONYMS.values()
        if any(v in cleaned_resume for v in variants)
    )
    structure_score = section_hits / len(SECTION_SYNONYMS)
    score += structure_score * weights["structure"]

    # === 2️⃣ Keywords (JD-aware) ===
    resume_keywords = extract_keywords(resume_text)
    jd_keywords = extract_keywords(job_description) if has_jd else set(TECH_TERMS)

    matched = {kw for kw in jd_keywords if _fuzzy_match(kw, resume_keywords)}
    keyword_ratio = len(matched) / max(1, len(jd_keywords))

    # ✅ FIX: Removed * 1.4 inflation multiplier — use raw ratio
    keyword_score = min(1.0, keyword_ratio)
    score += keyword_score * weights["keywords"]

    # === 3️⃣ Tech Coverage ===
    detected_role = _detect_role(job_description if has_jd else resume_text)
    tech_threshold = get_role_threshold(detected_role)
    tech_hits = sum(1 for t in TECH_TERMS if _fuzzy_match(t, resume_keywords))
    tech_score = min(1.0, tech_hits / tech_threshold)
    score += tech_score * weights["tech"]

    # === 4️⃣ Formatting ===
    fmt = 0.0
    if re.search(r"[\u2022\-•▪*]\s+", resume_text): fmt += 0.25
    if re.search(r"\b(19|20)\d{2}\b", resume_text): fmt += 0.2
    if re.search(r"[\w\.-]+@[\w\.-]+\.\w+", resume_text): fmt += 0.2
    if 300 < len(resume_text.split()) < 1000: fmt += 0.35
    score += fmt * weights["formatting"]

    # === 5️⃣ Baseline ===
    score += 0.5 * weights["baseline"]

    # === 6️⃣ Calibration — no artificial boosts ===
    ats = score * 100

    # ✅ FIX: Removed flat +12 boost and low-score floor guard entirely.
    # Scores below 40 are allowed — they signal genuinely poor resumes.

    # ✅ FIX: Ceiling is now role-aware; without a JD we cap lower
    if not has_jd:
        # Without a JD we can't truly assess keyword fit — confidence penalty
        ats = min(ats * 0.80, 70.0)
    else:
        ats = min(ats, 88.0)

    return round(max(0.0, ats), 2)
