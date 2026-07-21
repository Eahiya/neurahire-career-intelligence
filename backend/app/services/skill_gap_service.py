# backend/app/services/skill_gap_service.py
# ==========================================================
# Skill-Gap Heatmap -> Learning Path
#
# Computes, for a chosen target role:
#   - required skills (from role_database, 2000+ roles)
#   - the user's current skills (derived from analysis intelligence
#     + declared profile skills), graded by evidence strength
#   - the gap (required - current) with a per-skill importance weight
#   - a ranked, actionable learning path (with optional DSA drills)
# ==========================================================
from collections import Counter
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.db.models import (
    AnalysisHistory,
    IntelligenceMetadata,
    CandidateProfile,
    CareerGoal,
    DSAProblem,
)
from app.services import role_database
from app.services.career_growth_engine import generate_career_growth_insights


def _norm(s: str) -> str:
    return (s or "").strip().lower()


def search_roles(query: str, limit: int = 20) -> list:
    """Substring search over the role database for the target-role picker."""
    q = _norm(query)
    roles = role_database.get_all_roles()
    if not q:
        # A useful default set of popular roles when the picker first opens
        return roles[:limit]
    starts, contains = [], []
    for r in roles:
        rl = r.lower()
        if rl.startswith(q):
            starts.append(r)
        elif q in rl:
            contains.append(r)
    return (starts + contains)[:limit]


def _resolve_target_role(user_id: int, db: Session, requested: str = None) -> tuple:
    """
    Returns (role_name, source). Priority:
    explicit request > saved Career Goal > declared profile target > AI-recommended.
    """
    if requested and requested.strip():
        return requested.strip(), "query"

    goal = (
        db.query(CareerGoal)
        .filter(CareerGoal.user_id == user_id)
        .order_by(desc(CareerGoal.id))
        .first()
    )
    if goal and goal.target_role:
        return goal.target_role, "career_goal"

    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    if profile and profile.target_roles:
        if isinstance(profile.target_roles, list) and profile.target_roles:
            return profile.target_roles[0], "profile"

    latest = (
        db.query(AnalysisHistory)
        .filter(AnalysisHistory.user_id == user_id)
        .order_by(desc(AnalysisHistory.created_at))
        .first()
    )
    if latest and latest.recommended_roles:
        if isinstance(latest.recommended_roles, list) and latest.recommended_roles:
            return latest.recommended_roles[0], "recommended"

    return None, "none"


def _collect_current_skills(user_id: int, db: Session) -> Counter:
    """Aggregate the user's evidenced skills with frequency (evidence strength)."""
    counter = Counter()

    histories = db.query(AnalysisHistory).filter(AnalysisHistory.user_id == user_id).all()
    analysis_ids = [h.id for h in histories]

    for h in histories:
        for sk in (h.matched_skills or []):
            counter[_norm(sk)] += 1

    if analysis_ids:
        intel = db.query(IntelligenceMetadata).filter(
            IntelligenceMetadata.analysis_id.in_(analysis_ids)
        ).all()
        for rec in intel:
            if rec.insights:
                for sk in (rec.insights.get("matched_skills") or []):
                    counter[_norm(sk)] += 1

    profile = db.query(CandidateProfile).filter(CandidateProfile.user_id == user_id).first()
    if profile and isinstance(profile.skills_summary, list):
        for sk in profile.skills_summary:
            counter[_norm(sk)] += 1

    counter.pop("", None)
    return counter


def _dsa_drills_for_skill(skill: str, db: Session, limit: int = 2) -> list:
    """Surface related DSA problems for algorithm/CS-flavoured gaps only."""
    s = _norm(skill)
    ALGO_HINTS = {
        "algorithms", "data structures", "dynamic programming", "recursion",
        "arrays", "strings", "graphs", "trees", "sorting", "searching",
        "hashing", "linked list", "stack", "queue", "greedy", "backtracking",
        "problem solving", "leetcode", "competitive programming",
    }
    if not any(h in s or s in h for h in ALGO_HINTS):
        return []
    try:
        problems = db.query(DSAProblem).limit(200).all()
    except Exception:
        return []
    out = []
    for p in problems:
        hay = f"{p.category or ''} {' '.join(p.tags or [])}".lower()
        if s in hay:
            out.append({"slug": p.slug, "title": p.title, "difficulty": p.difficulty})
        if len(out) >= limit:
            break
    return out


def compute_skill_gap(user_id: int, db: Session, requested_role: str = None) -> dict:
    target_role, source = _resolve_target_role(user_id, db, requested_role)

    if not target_role:
        return {
            "status": "empty",
            "message": "Set a target role (or a Career Goal) to see your skill gap.",
            "target_role": None,
            "role_source": source,
        }

    required = role_database.get_role_skills(target_role)
    if not required:
        # Unknown role name — try a best-effort match against the DB
        matches = search_roles(target_role, limit=1)
        if matches:
            target_role = matches[0]
            required = role_database.get_role_skills(target_role)

    required_norm = []
    seen = set()
    for r in required:
        rn = _norm(r)
        if rn and rn not in seen:
            seen.add(rn)
            required_norm.append(rn)

    current = _collect_current_skills(user_id, db)
    max_freq = max(current.values()) if current else 1

    heatmap = []
    matched, gaps = [], []
    n = len(required_norm) or 1

    for idx, skill in enumerate(required_norm):
        # role_database lists lead with the most central skills
        centrality = round(1 - (idx / n), 3)
        if skill in current:
            freq = current[skill]
            weight = round(min(1.0, 0.55 + 0.45 * (freq / max_freq)), 3)
            heatmap.append({"skill": skill, "status": "have", "weight": weight, "centrality": centrality})
            matched.append(skill)
        else:
            weight = round(max(0.35, centrality), 3)
            heatmap.append({"skill": skill, "status": "gap", "weight": weight, "centrality": centrality})
            gaps.append((skill, centrality))

    # Bonus: strong skills the user has that this role doesn't explicitly require
    bonus = [
        {"skill": sk, "weight": round(min(1.0, 0.55 + 0.45 * (fr / max_freq)), 3)}
        for sk, fr in current.most_common()
        if sk not in seen
    ][:8]

    required_count = len(required_norm)
    matched_count = len(matched)
    coverage = round(100 * matched_count / required_count) if required_count else 0

    # Ranked gaps (most central first) drive the learning path
    gaps.sort(key=lambda x: x[1], reverse=True)
    ranked_gaps = [g[0] for g in gaps]

    learning_path = []
    for i, skill in enumerate(ranked_gaps[:6]):
        centrality = dict(gaps).get(skill, 0.5)
        priority = "high" if centrality >= 0.66 else "medium" if centrality >= 0.33 else "low"
        pretty = skill.title() if skill.islower() else skill
        learning_path.append({
            "skill": skill,
            "label": pretty,
            "priority": priority,
            "why": f"{pretty} is a core skill for {target_role}. Recruiters screening for this role expect to see it demonstrated.",
            "resources": [
                {"type": "learn", "label": f"Official docs / a guided course on {pretty}"},
                {"type": "practice", "label": f"Build a small project that uses {pretty} end-to-end"},
                {"type": "prove", "label": f"Add a resume bullet quantifying impact you delivered with {pretty}"},
            ],
            "dsa": _dsa_drills_for_skill(skill, db),
        })

    # Reuse the existing (pure-python) growth engine for next-best-actions
    try:
        growth = generate_career_growth_insights(
            timeline=[],
            skill_gaps=ranked_gaps[:4],
            target_roles=[target_role],
            current_readiness=coverage,
        )
        next_best_actions = growth.get("next_best_actions", [])
    except Exception:
        next_best_actions = []

    return {
        "status": "success",
        "target_role": target_role,
        "role_source": source,
        "coverage": {
            "score": coverage,
            "matched_count": matched_count,
            "required_count": required_count,
            "gap_count": len(ranked_gaps),
        },
        "heatmap": heatmap,
        "bonus_skills": bonus,
        "learning_path": learning_path,
        "next_best_actions": next_best_actions,
        "has_skill_data": bool(current),
    }
