# backend/app/services/opportunity_service.py
"""
Opportunity discovery.

Sources REAL, live job listings (via JSearch/RapidAPI) targeted to the user's
career goals, target roles, and recent recommended roles, then scores each
against the user's actual matched skills. No mock data.
"""
from sqlalchemy.orm import Session
from app.db.models import AnalysisHistory, IntelligenceMetadata, CareerGoal, CandidateProfile
from app.services.job_discovery_service import (
    fetch_live_jobs,
    JobSearchNotConfigured,
    JobSearchError,
)

# Re-exported so callers (routers) can distinguish "not configured" cleanly.
__all__ = ["get_opportunities", "JobSearchNotConfigured", "JobSearchError"]


def _collect_user_skills(user_id: int, db: Session) -> set:
    """Matched skills the user has demonstrated across their analyses."""
    user_skills = set()
    histories = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).all()
    analysis_ids = [h.id for h in histories]
    if analysis_ids:
        intel_records = db.query(IntelligenceMetadata).filter(
            IntelligenceMetadata.analysis_id.in_(analysis_ids)
        ).all()
        for rec in intel_records:
            if rec.insights:
                for s in rec.insights.get("matched_skills", []):
                    user_skills.add(s.strip().lower())
    return user_skills


def _collect_target_roles(user_id: int, db: Session) -> tuple:
    """Return (goal_roles, all_target_roles) derived from goals/profile/history."""
    goals = db.query(CareerGoal).filter(CareerGoal.user_id == user_id).all()
    goal_roles = [g.target_role for g in goals if g.target_role]

    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    target_roles = list(profile.target_roles) if (profile and profile.target_roles) else []

    if not target_roles and not goal_roles:
        latest = db.query(AnalysisHistory).filter(
            AnalysisHistory.user_id == user_id
        ).order_by(AnalysisHistory.created_at.desc()).first()
        if latest and latest.recommended_roles:
            target_roles = list(latest.recommended_roles)

    all_targets = list(dict.fromkeys(goal_roles + target_roles))  # preserve order, unique
    return goal_roles, all_targets


def _score_opportunity(opp: dict, user_skills: set, goal_roles: list) -> dict:
    """Attach match_score + AI-style reasoning based on real skill overlap."""
    req_skills = opp.get("required_skills", []) or []
    matched_skills = [s for s in req_skills if s.lower() in user_skills]
    missing_skills = [s for s in req_skills if s.lower() not in user_skills]

    total_req = len(req_skills)
    if total_req > 0:
        match_ratio = len(matched_skills) / total_req
        base_score = round(50 + (match_ratio * 40))
    else:
        match_ratio = 0.0
        base_score = 55  # unknown skill list — neutral-positive

    is_direct_goal = any(opp.get("role", "").lower() in gr.lower() for gr in goal_roles)
    bonus = 10 if is_direct_goal else 0
    match_score = min(100, max(10, base_score + bonus))

    if total_req == 0:
        reason = f"Live opening matched to your target role. {opp.get('base_reason', '')}"
    elif match_score >= 80:
        reason = (
            f"Excellent match — you already have {round(match_ratio * 100)}% of the "
            f"listed skills ({', '.join(matched_skills)}). {opp.get('base_reason', '')}"
        )
    elif match_score >= 60:
        reason = (
            f"Strong stepping stone. You bring {', '.join(matched_skills) if matched_skills else 'core experience'}; "
            f"you'd grow into {', '.join(missing_skills[:3])}. {opp.get('base_reason', '')}"
        )
    else:
        reason = (
            f"Stretch opportunity — this pushes you to pick up "
            f"{', '.join(missing_skills[:3])}. {opp.get('base_reason', '')}"
        )

    return {
        "opportunity_id": opp.get("opportunity_id"),
        "title": opp["title"],
        "role": opp["role"],
        "company": opp["company"],
        "match_score": match_score,
        "reason": reason,
        "missing_skills": missing_skills,
        "difficulty": opp.get("difficulty", "Medium"),
        "source": opp.get("source", "JSearch"),
        "type": opp.get("type", "Full-time"),
        "location": opp.get("location", "Remote"),
        "company_size": opp.get("company_size", "Unknown"),
        "salary": opp.get("salary", 0),
        "apply_url": opp.get("apply_url", ""),
        "logo": opp.get("logo", ""),
        "remote": opp.get("remote", False),
        "posted_at": opp.get("posted_at", ""),
        "description_snippet": opp.get("description_snippet", ""),
        "job_description": opp.get("job_description", ""),
    }


def get_opportunities(
    user_id: int,
    db: Session,
    query: str = None,
    location: str = None,
    remote_only: bool = False,
    limit: int = 24,
) -> list:
    """
    Discover live opportunities.

    - If `query` is provided, it drives the search directly (explicit search).
    - Otherwise, targets are derived from the user's goals / target roles /
      recent recommended roles.
    Raises JobSearchNotConfigured if the provider key is missing.
    """
    user_skills = _collect_user_skills(user_id, db)
    goal_roles, all_targets = _collect_target_roles(user_id, db)

    # Determine what to search for.
    if query and query.strip():
        targets = [query.strip()]
    else:
        targets = all_targets

    # No signal and no explicit query → nothing to search (caller guides the user).
    if not targets:
        return []

    # Cap the number of upstream calls (quota-friendly).
    targets = targets[:3]
    per_target = max(6, limit // len(targets))

    raw_opps = []
    for t in targets:
        raw_opps.extend(
            fetch_live_jobs(t, location=location, remote_only=remote_only, limit=per_target)
        )
        # (JobSearchNotConfigured propagates; JobSearchError propagates too so the
        #  router can surface a real error rather than silently returning nothing.)

    # De-duplicate by (title, company).
    seen = set()
    unique_opps = []
    for o in raw_opps:
        key = (o["title"].strip().lower(), o["company"].strip().lower())
        if key not in seen:
            seen.add(key)
            unique_opps.append(o)

    enriched = [_score_opportunity(o, user_skills, goal_roles) for o in unique_opps]
    enriched.sort(key=lambda x: x["match_score"], reverse=True)
    return enriched[:limit]
