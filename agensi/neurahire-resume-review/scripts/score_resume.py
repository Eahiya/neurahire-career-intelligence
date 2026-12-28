#!/usr/bin/env python3
"""
NeuraHire resume scorer (offline edition).

Scores a plain-text resume, optionally against a job description, with the
same deterministic heuristics the NeuraHire app uses as its non-AI pipeline:
ATS-style score, readability, tone mix, and skill matching against
NeuraHire's role/skill dictionary (skills.json, next to this file).

Python 3.8+, standard library only. Makes no network calls and writes no
files: it reads the files you name (or stdin) and prints a report.

Usage:
  python3 score_resume.py --resume resume.txt [--job job.txt] [--json]
  cat resume.txt | python3 score_resume.py --resume - --job job.txt
"""

import argparse
import json
import os
import re
import sys
from typing import Dict, List, Optional, Set

HERE = os.path.dirname(os.path.abspath(__file__))

# ---------------------------------------------------------------------------
# ATS score (port of backend/app/services/ats_score.py)
# ---------------------------------------------------------------------------

SECTION_SYNONYMS = {
    "education": ["education", "academic background", "qualification", "qualifications",
                  "educational details", "academics"],
    "experience": ["experience", "work history", "employment", "internship",
                   "professional experience", "work experience"],
    "projects": ["projects", "academic projects", "personal projects",
                 "key projects", "project experience"],
    "skills": ["skills", "technical skills", "core strengths",
               "expertise", "technical expertise"],
    "certifications": ["certifications", "courses", "training",
                       "licenses", "professional certifications"],
    "summary": ["summary", "profile", "about me",
                "objective", "career objective", "professional summary"],
    "achievements": ["achievements", "awards", "recognition",
                     "accomplishments", "honors"],
    "extracurricular": ["extracurricular", "activities", "leadership",
                        "responsibilities", "positions of responsibility"],
}

TECH_TERMS = [
    "python", "java", "c++", "c#", "go", "rust", "kotlin", "swift",
    "javascript", "typescript", "bash",
    "machine learning", "deep learning", "data science", "data analysis",
    "nlp", "computer vision", "statistics", "probability",
    "tensorflow", "keras", "pytorch", "scikit-learn",
    "pandas", "numpy", "matplotlib", "seaborn",
    "flask", "django", "fastapi", "spring boot",
    "node.js", "express", "rest api", "graphql",
    "react", "angular", "vue", "next.js",
    "html", "css", "bootstrap", "tailwind",
    "sql", "mysql", "postgresql", "mongodb",
    "redis", "sqlite", "nosql",
    "aws", "azure", "gcp", "google cloud",
    "docker", "kubernetes", "terraform",
    "ci/cd", "jenkins", "linux",
    "git", "github", "jira", "agile", "scrum",
    "data structures", "algorithms", "system design",
]

STOPWORDS = {
    "the", "a", "an", "is", "are", "was", "were", "to", "for", "and",
    "in", "on", "of", "with", "by", "this", "that", "from", "as", "at",
    "it", "its", "be", "been", "am", "or", "about", "into", "out",
    "up", "down", "then", "than", "over", "under", "again", "once",
    "responsible", "worked", "working", "knowledge", "ability",
    "strong", "excellent", "good", "basic", "various", "multiple",
    "hands-on", "familiar", "experience", "experiences",
    "using", "used", "developed", "built", "designed",
    "implemented", "created", "managed", "handled",
}


def _detect_role(text: str) -> str:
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


def _role_threshold(role: str) -> int:
    return {"Data Analyst": 14, "ML Engineer": 16, "Cybersecurity": 12,
            "Backend": 18, "default": 22}.get(role, 22)


def _clean(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s\+\#\.]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def _ngrams(tokens: List[str], n: int) -> List[str]:
    return [" ".join(tokens[i:i + n]) for i in range(len(tokens) - n + 1)]


def extract_keywords(text: str) -> Set[str]:
    tokens = [w for w in _clean(text).split() if w not in STOPWORDS and len(w) > 2]
    keywords = set(tokens)
    keywords.update(_ngrams(tokens, 2))
    keywords.update(_ngrams(tokens, 3))
    return keywords


def _fuzzy_match(term: str, keyword_set: Set[str]) -> bool:
    term = term.lower()
    for kw in keyword_set:
        if term == kw:
            return True
        if len(term) > 5 and len(kw) > 5 and (term in kw or kw in term):
            return True
    return False


def calculate_ats_score(resume_text: str, job_description: str = "") -> float:
    """0-100. Capped at 70 without a job description and 88 with one."""
    weights = {"structure": 0.20, "keywords": 0.35, "tech": 0.30,
               "formatting": 0.10, "baseline": 0.05}
    score = 0.0
    cleaned_resume = _clean(resume_text)
    has_jd = bool(job_description and job_description.strip())

    section_hits = sum(1 for variants in SECTION_SYNONYMS.values()
                       if any(v in cleaned_resume for v in variants))
    score += section_hits / len(SECTION_SYNONYMS) * weights["structure"]

    resume_keywords = extract_keywords(resume_text)
    jd_keywords = extract_keywords(job_description) if has_jd else set(TECH_TERMS)
    matched = {kw for kw in jd_keywords if _fuzzy_match(kw, resume_keywords)}
    score += min(1.0, len(matched) / max(1, len(jd_keywords))) * weights["keywords"]

    role = _detect_role(job_description if has_jd else resume_text)
    tech_hits = sum(1 for t in TECH_TERMS if _fuzzy_match(t, resume_keywords))
    score += min(1.0, tech_hits / _role_threshold(role)) * weights["tech"]

    fmt = 0.0
    if re.search(r"[\u2022\-•▪*]\s+", resume_text):
        fmt += 0.25
    if re.search(r"\b(19|20)\d{2}\b", resume_text):
        fmt += 0.2
    if re.search(r"[\w\.-]+@[\w\.-]+\.\w+", resume_text):
        fmt += 0.2
    if 300 < len(resume_text.split()) < 1000:
        fmt += 0.35
    score += fmt * weights["formatting"]

    score += 0.5 * weights["baseline"]

    ats = score * 100
    ats = min(ats * 0.80, 70.0) if not has_jd else min(ats, 88.0)
    return round(max(0.0, ats), 2)


# ---------------------------------------------------------------------------
# Readability and tone (port of backend/app/services/resume_scoring.py)
# ---------------------------------------------------------------------------

def _count_syllables(word: str) -> int:
    vowels = "aeiouy"
    word = word.lower()
    count = 0
    prev_vowel = False
    for ch in word:
        is_vowel = ch in vowels
        if is_vowel and not prev_vowel:
            count += 1
        prev_vowel = is_vowel
    if word.endswith("e") and count > 1:
        count -= 1
    return max(1, count)


def compute_readability_score(text: str) -> float:
    """Approximate Flesch Reading Ease, clamped to 30-100."""
    try:
        if not text:
            return 55.0
        t = re.sub(r"=== SECTION:\s*\w+\s*===", "", text)
        t = re.sub(r"<!--.*?-->", "", t)
        t = re.sub(r"\[hidden:?[^\]]*\]", "", t, flags=re.IGNORECASE).strip()
        if len(t.split()) < 20:
            return 55.0
        sentences = [s.strip() for s in re.split(r"[.!?\n\r\t•|*♦▪■▶—\-]+", t) if len(s.strip()) > 2]
        words = re.findall(r"\b[a-zA-Z]+\b", t.lower())
        syllables = sum(_count_syllables(w) for w in words)
        num_sentences = max(len(sentences), 1)
        num_words = max(len(words), 1)
        wps = min(num_words / num_sentences, 22.0)
        flesch = 206.835 - 1.015 * wps - 84.6 * (syllables / num_words)
        return round(max(30.0, min(100.0, flesch)), 2)
    except Exception:
        return 60.0


def analyze_tone(text: str) -> Dict[str, float]:
    """Share of formal / confident / team wording, in percent."""
    if not text.strip():
        return {"formal": 0.0, "confident": 0.0, "team": 0.0}
    lower = text.lower()
    formal_words = ["professional", "organization", "responsible", "experience",
                    "expertise", "demonstrated", "proficient", "developed", "supported",
                    "maintained", "ensured", "created", "analyzed"]
    confident_words = ["led", "achieved", "managed", "delivered", "built",
                       "designed", "improved", "optimized", "completed", "resolved",
                       "drove", "executed"]
    team_words = ["team", "collaborated", "worked", "together",
                  "cross-functional", "stakeholders", "partnered", "assisted",
                  "facilitated", "guided"]
    formal = sum(lower.count(w) for w in formal_words)
    confident = sum(lower.count(w) for w in confident_words)
    team = sum(lower.count(w) for w in team_words)
    total = formal + confident + team
    if total == 0:
        return {"formal": 33.33, "confident": 33.33, "team": 33.33}
    boost = 0.5
    adjusted = total + boost * 3
    return {
        "formal": round((formal + boost) / adjusted * 100, 2),
        "confident": round((confident + boost) / adjusted * 100, 2),
        "team": round((team + boost) / adjusted * 100, 2),
    }


# ---------------------------------------------------------------------------
# Skill extraction (port of extract_skills_universal in similarity.py and
# find_missing_keywords in suggestor.py). Word lists live in skills.json.
# ---------------------------------------------------------------------------

def load_skill_data(path: str = os.path.join(HERE, "skills.json")) -> Dict:
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    return {
        "skills": data["skills"],
        "filler_words": set(data["filler_words"]),
        "non_skill_noise": set(data["non_skill_noise"]),
        "negation_terms": data["negation_terms"],
        "missing_blacklist": set(data["missing_blacklist"]),
    }


_CLEAN_RE = re.compile(r"[^a-z0-9\s\+\#\.]")
_SPACE_RE = re.compile(r"\s+")
_SECTION_SKIP = {"certification", "disclaimers", "disclaimer", "footer", "noise", "assisted", "helped"}


def _normalize_synonyms(t: str) -> str:
    t = t.lower()
    t = re.sub(r"\bgcp\b", "google cloud platform", t)
    t = re.sub(r"\bjs\b", "javascript", t)
    t = re.sub(r"\bml\b", "machine learning", t)
    t = re.sub(r"\bai\b", "artificial intelligence", t)
    return t


def _clean_text(text: str) -> str:
    text = re.sub(r"\[hidden:?[^\]]*\]", "", text, flags=re.IGNORECASE).lower()
    text = _SPACE_RE.sub(" ", _CLEAN_RE.sub(" ", text))
    return _normalize_synonyms(text).strip()


def extract_skills(text: str, data: Dict) -> List[str]:
    """Known skills found in text, skipping negated mentions ("learning X")."""
    if not text:
        return []
    text = re.sub(r"\[hidden:?[^\]]*\]", "", text, flags=re.IGNORECASE)
    cleaned = _clean_text(text)

    skills_lines, other_lines = [], []
    in_skills = False
    for line in text.split("\n"):
        line = line.strip()
        if not line:
            continue
        low = line.lower()
        short = len(low.split()) <= 4
        if short and any(h in low for h in ["skills", "technical skills", "technologies",
                                            "core competencies", "tools", "expertise"]):
            in_skills = True
            continue
        elif short and any(h in low for h in ["experience", "education", "projects", "employment",
                                              "summary", "objective", "certifications"]):
            in_skills = False
        (skills_lines if in_skills else other_lines).append(line)

    skills_text = " " + " ".join(skills_lines).lower() + " "
    other_text = " " + " ".join(other_lines).lower() + " "
    negations = data["negation_terms"]

    def negated(t: str, idx: int) -> bool:
        return any(n in t[max(0, idx - 35):idx] for n in negations)

    def found_in(t: str, pattern) -> bool:
        return any(not negated(t, m.start()) for m in pattern.finditer(t))

    found = []
    for skill in data["skills"]:
        s = skill.lower()
        if s in _SECTION_SKIP or s in data["non_skill_noise"]:
            continue
        pattern = re.compile(rf"(?<![\w\-\/]){re.escape(s)}(?![\w\-\/])")
        if found_in(skills_text, pattern):
            found.append(skill)
            continue
        if s not in data["filler_words"] and found_in(other_text, pattern) and len(s) > 2:
            found.append(skill)

    evidence = [
        (["artificial intelligence", "ai"],
         ["artificial intelligence", "ai", "deep learning", "neural networks", "nlp", "pytorch", "tensorflow"]),
        (["machine learning", "ml"],
         ["machine learning", "ml", "regression", "classification", "supervised", "pytorch", "scikit-learn"]),
        (["cloud", "cloud computing"],
         ["cloud", "aws", "azure", "gcp", "google cloud platform", "devops"]),
    ]
    for concepts, proof in evidence:
        if any(c in found for c in concepts) and not any(w in cleaned for w in proof):
            found = [f for f in found if f not in concepts]
    return sorted(set(found))


def find_missing_skills(resume_skills: List[str], jd_skills: List[str], data: Dict) -> List[str]:
    """Job skills the resume does not show, longest phrases first, at most 10."""
    blacklist = data["missing_blacklist"]
    jd = {s.lower() for s in jd_skills} - blacklist
    res = {s.lower() for s in resume_skills} - blacklist
    if not jd:
        return []
    missing = [s for s in jd if not any(s in r or r in s for r in res)]
    missing.sort(key=lambda s: (-len(s), s))
    condensed: List[str] = []
    for s in missing:
        if not any(s in kept for kept in condensed):
            condensed.append(s)
    return condensed[:10]


# ---------------------------------------------------------------------------
# Resume checks the agent uses for feedback (skill-only, not in the app)
# ---------------------------------------------------------------------------

_BULLET_RE = re.compile(r"^\s*([\u2022\-•▪*]|\d+[.)])\s+")
_METRIC_RE = re.compile(r"\d|%|\$|€|£|₹")


def resume_checks(resume_text: str) -> Dict:
    cleaned = _clean(resume_text)
    sections_found = [name for name, variants in SECTION_SYNONYMS.items()
                      if any(v in cleaned for v in variants)]
    bullets = [line.strip() for line in resume_text.splitlines() if _BULLET_RE.match(line)]
    quantified = [b for b in bullets if _METRIC_RE.search(_BULLET_RE.sub("", b))]
    return {
        "word_count": len(resume_text.split()),
        "sections_found": sections_found,
        "sections_missing": [s for s in SECTION_SYNONYMS if s not in sections_found],
        "has_email": bool(re.search(r"[\w\.-]+@[\w\.-]+\.\w+", resume_text)),
        "has_years": bool(re.search(r"\b(19|20)\d{2}\b", resume_text)),
        "bullet_count": len(bullets),
        "quantified_bullet_count": len(quantified),
    }


# ---------------------------------------------------------------------------
# Report
# ---------------------------------------------------------------------------

def score(resume_text: str, job_text: str = "", data: Optional[Dict] = None) -> Dict:
    data = data or load_skill_data()
    has_jd = bool(job_text and job_text.strip())
    resume_skills = extract_skills(resume_text, data)
    report = {
        "ats_score": calculate_ats_score(resume_text, job_text),
        "ats_score_cap": 88.0 if has_jd else 70.0,
        "readability": compute_readability_score(resume_text),
        "tone": analyze_tone(resume_text),
        "resume_skills": resume_skills,
        "checks": resume_checks(resume_text),
        "job_description_given": has_jd,
    }
    if has_jd:
        jd_skills = extract_skills(job_text, data)
        missing = find_missing_skills(resume_skills, jd_skills, data)
        res_lower = {s.lower() for s in resume_skills}
        matched = sorted(s for s in jd_skills if s.lower() in res_lower)
        report.update({
            "job_skills": jd_skills,
            "matched_skills": matched,
            "missing_skills": missing,
            "skill_match_percent": round(100 * len(matched) / len(jd_skills), 1) if jd_skills else None,
            "job_word_count": len(job_text.split()),
        })
    return report


def _read(path: str) -> str:
    if path == "-":
        return sys.stdin.read()
    with open(path, encoding="utf-8", errors="replace") as fh:
        return fh.read()


def _text_report(r: Dict) -> str:
    c = r["checks"]
    lines = [
        "NeuraHire resume score (offline heuristics)",
        (f"ATS-style score:  {r['ats_score']} / 100 (max {r['ats_score_cap']:.0f} "
         f"{'with' if r['job_description_given'] else 'without'} a job description)"),
        f"Readability:      {r['readability']} (Flesch, 30-100; higher is easier)",
        "Tone mix:         formal {formal}% / confident {confident}% / team {team}%".format(**r["tone"]),
        f"Words:            {c['word_count']}",
        f"Sections found:   {', '.join(c['sections_found']) or 'none'}",
        f"Sections missing: {', '.join(c['sections_missing']) or 'none'}",
        f"Bullets:          {c['bullet_count']} ({c['quantified_bullet_count']} with numbers)",
        f"Skills found:     {', '.join(r['resume_skills']) or 'none recognised'}",
    ]
    if r["job_description_given"]:
        pct = r["skill_match_percent"]
        lines += [
            f"Job skills:       {', '.join(r['job_skills']) or 'none recognised'}",
            f"Matched:          {', '.join(r['matched_skills']) or 'none'}",
            f"Missing:          {', '.join(r['missing_skills']) or 'none'}",
            f"Skill match:      {pct if pct is not None else 'n/a'}%",
        ]
    return "\n".join(lines)


def main(argv: Optional[List[str]] = None) -> int:
    ap = argparse.ArgumentParser(description="Score a plain-text resume (offline).")
    ap.add_argument("--resume", required=True, help="resume text file, or - for stdin")
    ap.add_argument("--job", help="job description text file (optional)")
    ap.add_argument("--json", action="store_true", help="print JSON instead of text")
    args = ap.parse_args(argv)

    resume_text = _read(args.resume)
    if len(resume_text.split()) < 30:
        print("The resume text has fewer than 30 words. Extract the full text first "
              "(see SKILL.md), then run this again.", file=sys.stderr)
        return 2
    job_text = _read(args.job) if args.job else ""
    report = score(resume_text, job_text)
    print(json.dumps(report, indent=2) if args.json else _text_report(report))
    return 0


if __name__ == "__main__":
    sys.exit(main())
