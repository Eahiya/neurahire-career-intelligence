# backend/app/services/career_growth_engine.py

def generate_career_growth_insights(timeline, skill_gaps, target_roles, current_readiness):
    """
    Generates future-oriented career growth insights based on historical telemetry.
    """
    # 1. Next Best Actions
    next_best_actions = []
    if skill_gaps:
        for gap in skill_gaps[:3]: # Take top 3 gaps
            next_best_actions.append({
                "action": f"Master {gap}",
                "reasoning": f"Critical missing skill for your target roles.",
                "impact": "High"
            })
            
    if len(next_best_actions) < 3 and target_roles:
        next_best_actions.append({
            "action": f"Build portfolio project for {target_roles[0]}",
            "reasoning": "Demonstrate practical application of your existing skills.",
            "impact": "Medium"
        })
        
    if not next_best_actions:
        next_best_actions.append({
            "action": "Update LinkedIn profile",
            "reasoning": "Keep your professional network informed.",
            "impact": "Low"
        })

    # 2. Readiness Projection
    projected_readiness = min(current_readiness + (len(next_best_actions) * 4), 100) if current_readiness > 0 else 0
    readiness_projection = {
        "current": current_readiness,
        "projected": projected_readiness,
        "confidence": "High" if len(timeline) > 2 else "Medium" if len(timeline) > 0 else "Low"
    }

    # 3. Career Momentum
    momentum_status = "Stagnant"
    momentum_reason = "Not enough data to determine momentum."
    
    if len(timeline) >= 2:
        recent_scores = [t.get("smart_match") or t.get("ats_score", 0) for t in timeline[:3]]
        # Timeline is descending (newest first)
        if len(recent_scores) >= 2:
            if recent_scores[0] > recent_scores[-1]:
                momentum_status = "Improving"
                diff = round(recent_scores[0] - recent_scores[-1], 1)
                momentum_reason = f"Scores increased by {diff}% over recent analyses."
            elif recent_scores[0] < recent_scores[-1]:
                momentum_status = "Declining"
                diff = round(recent_scores[-1] - recent_scores[0], 1)
                momentum_reason = f"Scores decreased by {diff}% over recent analyses."
            else:
                momentum_status = "Stagnant"
                momentum_reason = "Scores have plateaued. Try implementing the Next Best Actions."
    elif len(timeline) == 1:
        momentum_status = "Initiated"
        momentum_reason = "First analysis completed. Begin learning to build momentum."

    career_momentum = {
        "status": momentum_status,
        "reason": momentum_reason
    }

    return {
        "next_best_actions": next_best_actions[:3],
        "readiness_projection": readiness_projection,
        "career_momentum": career_momentum
    }
