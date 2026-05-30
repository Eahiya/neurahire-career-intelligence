# =========================================
# Recruiter Rejection Engine
# Brutally Honest, Signal-Based
# =========================================

from typing import Dict, List


def recruiter_rejection_analysis(
    ats_score: float,
    similarity_score: float,
    ai_score: float,
    readability_score: float,
    matched_skills: List[str],
    missing_skills: List[str],
    recommended_roles: List[str],
) -> Dict:
    reasons = []
    risk_score = 0

    # =============================
    # 1️⃣ ATS RED FLAGS
    # =============================
    if ats_score < 60:
        reasons.append({
            "type": "ATS",
            "severity": "HIGH",
            "message": "Resume may fail ATS due to weak keyword alignment or structure."
        })
        risk_score += 30
    elif ats_score < 75:
        reasons.append({
            "type": "ATS",
            "severity": "MEDIUM",
            "message": "ATS score is average — resume may be screened out in competitive roles."
        })
        risk_score += 15

    # =============================
    # 2️⃣ SKILL GAPS
    # =============================
    if len(missing_skills) >= 5:
        reasons.append({
            "type": "SKILLS",
            "severity": "HIGH",
            "message": f"Missing multiple core skills: {', '.join(missing_skills[:5])}."
        })
        risk_score += 25
    elif len(missing_skills) >= 2:
        reasons.append({
            "type": "SKILLS",
            "severity": "MEDIUM",
            "message": f"Some expected skills are missing: {', '.join(missing_skills[:3])}."
        })
        risk_score += 12

    # =============================
    # 3️⃣ READABILITY (6-second scan)
    # =============================
    if readability_score < 40:
        reasons.append({
            "type": "READABILITY",
            "severity": "MEDIUM",
            "message": "Resume is dense and hard to skim in a 6-second recruiter scan."
        })
        risk_score += 10

    # =============================
    # 4️⃣ RELEVANCE / INTENT MISMATCH
    # =============================
    if similarity_score < 45:
        reasons.append({
            "type": "RELEVANCE",
            "severity": "HIGH",
            "message": "Resume content does not strongly align with the job description."
        })
        risk_score += 20

    # =============================
    # 5️⃣ CONFIDENCE SIGNAL
    # =============================
    if ai_score < 50:
        reasons.append({
            "type": "CONFIDENCE",
            "severity": "LOW",
            "message": "Resume lacks strong action-driven or impact-oriented language."
        })
        risk_score += 5

    # =============================
    # FINAL NORMALIZATION
    # =============================
    risk_score = min(100, risk_score)

    if risk_score >= 65:
        level = "HIGH"
    elif risk_score >= 35:
        level = "MEDIUM"
    else:
        level = "LOW"

    return {
        "risk_score": risk_score,
        "risk_level": level,
        "rejection_reasons": reasons
    }
