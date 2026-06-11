# =========================================
# Resume Optimization Priority Engine v1.1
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
      "optimization_priority": str,
      "optimization_signals": List[str]
    }
    """

    risk = 0
    signals = []

    # 1️⃣ ATS Risk (30%)
    if ats_score < 70:
        penalty = min(30, (70 - ats_score) * 0.6)
        risk += penalty
        signals.append("ATS parser alignment opportunities")

    # 2️⃣ Role / Intent Risk (25%)
    intent_gap = 100 - ((similarity_score * 0.6) + (ai_score * 0.4))
    penalty = min(25, intent_gap * 0.25)
    if penalty > 8:
        risk += penalty
        signals.append("Semantic overlap improvement areas")

    # 3️⃣ Readability Risk (15%)
    if readability_score < 45:
        penalty = min(15, (45 - readability_score) * 0.4)
        risk += penalty
        signals.append("Readability optimization potential")

    # 4️⃣ Skill Gap Risk (15%)
    if len(missing_skills) >= 3:
        # Phase 3/8: Adaptive fairness for career switchers. If AI score is decent, halve the penalty
        base_penalty = len(missing_skills) * 3
        if ai_score >= 60:
            base_penalty = base_penalty * 0.5
        penalty = min(15, base_penalty)
        risk += penalty
        signals.append("Core skill gap identified")

    # 5️⃣ Recruiter Red Flags (15%)
    if recruiter_rejection.get("optimization_priority") == "High Priority":
        risk += 15
        signals.append("Simulated recruiter friction detected")

    # Cap and normalize without pseudo-scientific precision
    risk_score = int(min(100, risk))

    if risk_score < 30:
        level = "Low Priority"
    elif risk_score < 60:
        level = "Medium Priority"
    else:
        level = "High Priority"

    return {
        "risk_score": risk_score,
        "optimization_priority": level,
        "optimization_signals": signals,
    }
