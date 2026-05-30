# =========================================
# Resume Risk Scoring Engine v1.0
# =========================================

from typing import Dict, List


def resume_risk_score(
    ats_score: float,
    similarity_score: float,
    ai_score: float,
    readability_score: float,
    missing_skills: List[str],
    recruiter_rejection: Dict,
) -> Dict:
    """
    Returns:
    {
      "risk_score": int (0–100),
      "risk_level": str,
      "contributors": List[str]
    }
    """

    risk = 0
    contributors = []

    # 1️⃣ ATS Risk (30%)
    if ats_score < 70:
        penalty = min(30, (70 - ats_score) * 0.6)
        risk += penalty
        contributors.append("Low ATS compatibility")

    # 2️⃣ Role / Intent Risk (25%)
    intent_gap = 100 - ((similarity_score * 0.6) + (ai_score * 0.4))
    penalty = min(25, intent_gap * 0.25)
    if penalty > 8:
        risk += penalty
        contributors.append("Weak alignment with target role")

    # 3️⃣ Readability Risk (15%)
    if readability_score < 45:
        penalty = min(15, (45 - readability_score) * 0.4)
        risk += penalty
        contributors.append("Hard to scan quickly")

    # 4️⃣ Skill Gap Risk (15%)
    if len(missing_skills) >= 3:
        penalty = min(15, len(missing_skills) * 3)
        risk += penalty
        contributors.append("Critical skills missing")

    # 5️⃣ Recruiter Red Flags (15%)
    if recruiter_rejection.get("severity") == "high":
        risk += 15
        contributors.append("Immediate recruiter red flags")

    # Cap and normalize
    risk_score = round(min(100, risk))

    if risk_score < 30:
        level = "Low Risk"
    elif risk_score < 60:
        level = "Moderate Risk"
    else:
        level = "High Risk"

    return {
        "risk_score": risk_score,
        "risk_level": level,
        "contributors": contributors,
    }
