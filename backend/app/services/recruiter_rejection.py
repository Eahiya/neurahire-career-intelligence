from typing import List, Dict

def recruiter_rejection_analysis(results: Dict) -> Dict:
    ats = results.get("ats_score", 0)
    sim = results.get("similarity_score", 0)
    ai = results.get("ai_score", 0)
    readability = results.get("readability_score", 0)
    missing_skills = results.get("missing_skills", [])

    reasons: List[str] = []

    if sim < 40:
        reasons.append("Low keyword match for the target role")

    if ai < 50:
        reasons.append("Low AI relevance (experience does not strongly match role intent)")

    if ats < 60:
        reasons.append("ATS compatibility issues (format or structure problems)")

    if readability < 45:
        reasons.append("Hard to scan quickly (low readability)")

    if len(missing_skills) >= 3:
        reasons.append(
            f"Missing critical skills: {', '.join(missing_skills[:4])}"
        )

    # Risk score (same formula as earlier)
    risk_score = round(
        100 - (0.4 * ats + 0.3 * sim + 0.3 * ai), 2
    )

    if risk_score <= 30:
        level = "Low"
    elif risk_score <= 60:
        level = "Medium"
    else:
        level = "High"

    return {
        "risk_score": risk_score,
        "risk_level": level,
        "rejection_reasons": reasons or ["No major rejection signals detected"]
    }
