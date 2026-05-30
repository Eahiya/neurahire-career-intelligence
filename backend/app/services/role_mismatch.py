# =========================================
# Role Mismatch Intelligence Engine
# =========================================

from typing import List, Dict


ROLE_EXPECTATIONS = {
    "Data Scientist": {
        "signals": [
            "machine learning", "statistics", "model", "prediction",
            "experiment", "hypothesis", "analysis"
        ],
        "expectations": [
            "End-to-end ML project ownership",
            "Model evaluation metrics (accuracy, RMSE, F1)",
            "Statistical reasoning and experimentation",
            "Business impact of data insights"
        ],
    },
    "Data Analyst": {
        "signals": [
            "sql", "excel", "dashboard", "visualization", "reporting"
        ],
        "expectations": [
            "Clear dashboards and reports",
            "Stakeholder-driven analysis",
            "Data storytelling",
            "Business KPIs"
        ],
    },
    "Machine Learning Engineer": {
        "signals": [
            "deployment", "pipeline", "api", "model serving", "mlops"
        ],
        "expectations": [
            "Production ML systems",
            "Model deployment & monitoring",
            "Pipelines and scalability",
            "Engineering rigor"
        ],
    },
}


def role_mismatch_analysis(
    target_role: str,
    matched_skills: List[str],
    similarity_score: float,
    ai_score: float,
) -> Dict:
    """
    Explain why a resume does or does not strongly align with a role.
    """

    role_data = ROLE_EXPECTATIONS.get(target_role)
    if not role_data:
        return {}

    expected_signals = role_data["signals"]
    expectations = role_data["expectations"]

    matched_lower = [s.lower() for s in matched_skills]
    signal_hits = sum(
        1 for s in expected_signals
        if any(s in m for m in matched_lower)
    )

    signal_ratio = signal_hits / max(1, len(expected_signals))

    if signal_ratio > 0.65 and ai_score > 70:
        strength = "strong"
    elif signal_ratio > 0.35:
        strength = "moderate"
    else:
        strength = "weak"

    why_not = []
    fixes = []

    if strength != "strong":
        if similarity_score < 50:
            why_not.append(
                "Resume language does not closely match role-specific terminology"
            )
            fixes.append(
                "Rewrite experience using role-specific keywords and phrasing"
            )

        if signal_ratio < 0.4:
            why_not.append(
                "Key role-defining signals are missing or under-emphasized"
            )
            fixes.append(
                "Add 1–2 projects clearly aligned with this role’s core work"
            )

        if ai_score < 60:
            why_not.append(
                "Experience appears tool-focused rather than outcome-driven"
            )
            fixes.append(
                "Highlight measurable results and decision-making impact"
            )

    return {
        "target_role": target_role,
        "signal_strength": strength,
        "why_not_clear_fit": why_not,
        "what_recruiter_expected": expectations,
        "how_to_fix": fixes,
    }
