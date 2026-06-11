from typing import List, Dict

def recruiter_rejection_analysis(results: Dict) -> Dict:
    ats = results.get("ats_score", 0)
    sim = results.get("similarity_score", 0)
    ai = results.get("ai_score", 0)
    readability = results.get("readability_score", 0)
    missing_skills = results.get("missing_skills", [])

    friction_points: List[str] = []

    if sim < 40:
        friction_points.append("Opportunity to translate past experience into target role terminology")

    if ai < 50:
        friction_points.append("Consider highlighting foundational transferable skills for stronger alignment")

    if ats < 60:
        friction_points.append("Simplifying formatting will improve automated parser extraction")

    if readability < 45:
        friction_points.append("Streamlining layout will enhance readability and impact")

    if len(missing_skills) >= 3:
        friction_points.append(
            f"Potential areas for upskilling or keyword addition: {', '.join(missing_skills[:4])}"
        )

    # Risk score (normalized, no false precision decimals)
    risk_score = int(100 - (0.4 * ats + 0.3 * sim + 0.3 * ai))

    if risk_score <= 30:
        priority = "Low Priority"
    elif risk_score <= 60:
        priority = "Medium Priority"
    else:
        priority = "High Priority"

    return {
        "risk_score": risk_score,
        "optimization_priority": priority,
        "friction_points": friction_points or ["No major optimization signals detected"]
    }
