# ==========================================================
# Recruiter POV — Evidence-Backed 6 Second Scan (v3.0)
# ==========================================================

import re
from collections import Counter

def recruiter_scan(text: str):
    """
    Simulates what a recruiter notices in a fast ~6-second scan.
    Requires concrete, evidence-backed evaluation indicators:
    detects quantified metrics, action verbs, and weak filler statements.
    """
    if not text or len(text.strip()) < 15:
        return {
            "noticed_sections": {"experience": False, "skills": False, "education": False, "projects": False},
            "top_keywords": [],
            "red_flags": ["Empty or unreadable text submitted"],
            "scan_verdict": "Unreadable resume structure",
            "evidence_notes": "Unable to verify credentials due to empty input text."
        }

    lower = text.lower()

    # Detect critical section markers
    sections = {
        "experience": bool(re.search(r"\bexperience\b|=== section: experience ===", lower)),
        "skills": bool(re.search(r"\bskills\b|=== section: skills ===", lower)),
        "education": bool(re.search(r"\beducation\b|=== section: education ===", lower)),
        "projects": bool(re.search(r"\bprojects?\b|=== section: projects ===", lower)),
    }

    # Extract high-frequency keywords excluding common formatting symbols
    keywords = re.findall(r"\b[a-z]{4,}\b", lower)
    common_terms = [w for w, _ in Counter(keywords).most_common(10) if w not in ["section", "columns", "left", "right"]]

    red_flags = []
    evidence_points = []

    # 1. Quantifiable Impact Evidence
    impact_matches = re.findall(r"\b(\d+%\s*|\$\d+(?:,\d+)*(?:\s*[kKmM])?|\b\d+\+\b)\b", text)
    if impact_matches:
        evidence_points.append(f"Found {len(impact_matches)} quantified business impact metrics (e.g., {', '.join(impact_matches[:3])}).")
    else:
        red_flags.append("No quantified impact metrics (%, $, count) detected — duties look purely task-oriented.")

    # 2. Strong Leadership / Active Action Verbs
    strong_verbs = ["led", "managed", "built", "implemented", "delivered", "designed", "optimized", "spearheaded", "architected", "drove", "increased", "reduced"]
    found_verbs = [v for v in strong_verbs if rf"\b{v}\b" in lower]
    if found_verbs:
        evidence_points.append(f"Strong active voice verified via leadership/execution verbs: {', '.join(found_verbs[:4])}.")
    else:
        red_flags.append("Lacks strong active voice verbs (e.g. spearheaded, architected) — phrasing feels passive.")

    # 3. Passive Filler / Weak Wording
    weak_phrases = ["responsible for", "assisted with", "team player", "hard worker", "duties included"]
    found_weak = [p for p in weak_phrases if p in lower]
    if found_weak:
        red_flags.append(f"Contains passive/cliché phrasing: '{found_weak[0]}' which reduces recruiter confidence.")

    # 4. Length and Formatting structural check
    word_count = len(text.split())
    if word_count < 150:
        red_flags.append("Resume is extremely short (under 150 words) — lacks critical details to establish capability.")
    elif word_count > 600:
        evidence_points.append("Comprehensive professional history with solid detail density.")

    # Construct the verdict summary based on accumulated concrete evidence
    if not red_flags:
        verdict = "Excellent first scan. Highly action-driven and metric-backed."
    elif len(red_flags) == 1:
        verdict = "Strong layout, but missing active metrics or action verbs in key sections."
    else:
        verdict = "Needs calibration. Bullet points lack active ownership or business impact."

    return {
        "noticed_sections": sections,
        "top_keywords": common_terms[:8],
        "red_flags": red_flags,
        "scan_verdict": verdict,
        "evidence_notes": " | ".join(evidence_points) if evidence_points else "No active evidence verified. Re-write achievements using the STAR method."
    }
