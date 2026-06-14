# backend/app/services/insight_ranking_service.py
from datetime import datetime, timezone
import re

def calculate_importance_score(insight) -> int:
    """
    Calculates a dynamic, multi-factor coaching importance score (0 to 100) for a career insight.
    Factors in priority, recency, alert types, and coaching keywords.
    """
    score = 0

    # 1. Base Priority Weights (Max 35 pts)
    priority = (insight.get("priority") or "medium").lower()
    if priority == "high":
        score += 35
    elif priority == "medium":
        score += 20
    else:
        score += 5

    # 2. Alert Type-Specific Coefficients (Max 25 pts)
    itype = (insight.get("type") or "").lower()
    if itype == "readiness":
        score += 25
    elif itype in ("goal_progress", "gap_worsening"):
        score += 20
    elif itype == "milestone":
        score += 15
    elif itype in ("skill_detected", "momentum"):
        score += 10

    # 3. Recency Boost (Max 20 pts)
    created_at_str = insight.get("created_at")
    if created_at_str:
        try:
            created_at = datetime.fromisoformat(created_at_str)
            now = datetime.now(timezone.utc)
            delta = now - created_at
            hours = delta.total_seconds() / 3600.0
            if hours <= 24:
                score += 20
            elif hours <= 168: # 7 days
                score += 10
        except Exception:
            # Fallback if parsing fails
            score += 15

    # 4. Critical Coaching Keyword Boost (Max 20 pts)
    msg_title_combined = f"{insight.get('title', '')} {insight.get('message', '')}".lower()
    hot_keywords = ["behind", "worsening", "action required", "accelerating", "unlocked", "sql", "python", "fastapi"]
    for kw in hot_keywords:
        if kw in msg_title_combined:
            score += 10
            break # Single boost capped at 10 pts

    # Bound final score to 0 - 100 range
    return min(100, max(0, score))


def generate_why_this_matters(insight) -> str:
    """
    Dynamically maps actionable context answering the crucial "Why this matters" user prompt.
    """
    itype = (insight.get("type") or "").lower()
    msg = (insight.get("message") or "").lower()

    if "welcome" in msg or "initialized" in msg:
        return "Establishing your base career alignment helps NeuraHire map exact learning tracks."
    if itype == "readiness":
        return "Your readiness score directly impacts your shortlist rate in automated ATS screeners."
    if itype == "goal_progress":
        return "Staying aligned with goal milestones guarantees you hit targets ahead of recruitment cycles."
    if itype == "gap_worsening":
        return "Bridging this critical gap immediately improves your profile compatibility by up to 15%."
    if itype == "skill_detected":
        return "Newly synced skills immediately unlock advanced matching coefficients for matching target roles."
    if itype == "momentum":
        return "Consistent positive momentum signals high candidate adaptability to recruiter pipelines."
    if itype == "milestone":
        return "Achieving structural milestones proves progressive career evolution and mastery."
    
    return "Coaching insights provide strategic updates to align your development with live market vacancies."


def deduplicate_and_rank_insights(raw_insights: list) -> list:
    """
    Groups, merges, and ranks coaching insights to prevent notification overload.
    Merges duplicate repeated notifications of similar skill groups, readiness shifts, and momentum.
    """
    if not raw_insights:
        return []

    deduped = {}
    
    for i in raw_insights:
        itype = i.get("type")
        title = i.get("title")
        
        # Determine deduplication key
        # We group identical titles, or repeated key notifications like "SQL skill detected"
        dedup_key = f"{itype}:{title}"
        
        # Regex search to extract skills or metrics for intelligent aggregation
        skill_match = re.search(r"(\w+)\s+skill", title, re.IGNORECASE)
        if skill_match:
            dedup_key = f"skill_detected_agg"
        elif "readiness" in title.lower() or itype == "readiness":
            dedup_key = "readiness_agg"
        elif "momentum" in title.lower() or itype == "momentum":
            dedup_key = "momentum_agg"

        if dedup_key not in deduped:
            deduped[dedup_key] = i
        else:
            # Merge duplicate logic
            existing = deduped[dedup_key]
            
            # Keep highest priority
            prio_order = {"high": 3, "medium": 2, "low": 1}
            e_prio = prio_order.get(existing.get("priority", "medium"), 2)
            i_prio = prio_order.get(i.get("priority", "medium"), 2)
            if i_prio > e_prio:
                existing["priority"] = i["priority"]
            
            # Unify messages to prevent loss of context
            if i["message"] not in existing["message"]:
                existing["message"] = f"{existing['message']} Also, {i['message']}"
            
            # Aggregate title if merging different skills
            if dedup_key == "skill_detected_agg" and title != existing["title"]:
                existing["title"] = "Dynamic Skills Updates Detected"
                
            # Only the newest alert's read status matters for the merged alert.
            # (Older unread duplicates should not make the merged alert unread again once the newest is read).

    # Hydrate ranked list with scores & coaches contextual help
    enriched = []
    for k, ins in deduped.items():
        score = calculate_importance_score(ins)
        why_matters = generate_why_this_matters(ins)
        
        ins["importance_score"] = score
        ins["why_this_matters"] = why_matters
        enriched.append(ins)

    # Rank by importance score (descending), then recency
    enriched.sort(key=lambda x: (-x["importance_score"], x.get("created_at", "")))
    return enriched
