# backend/app/routers/history_routes.py

from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import Dict
from datetime import datetime, timezone
import json

from app.database import get_db, User
from app.db.models import AnalysisHistory
from app.auth import get_current_user  # centralized auth dependency

router = APIRouter(prefix="/history", tags=["History"])


# ==========================================================
# 📜 GET USER HISTORY (SINGLE CANONICAL ROUTE)
# ==========================================================
@router.get("", tags=["History"])
def get_user_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    """
    Fetch paginated analysis history for the logged-in user.
    NOTE: Only ONE route (/api/history). Trailing slash removed intentionally.
    """
    records = (
        db.query(AnalysisHistory)
        .filter(AnalysisHistory.user_id == current_user.id)
        .order_by(AnalysisHistory.created_at.desc())
        .limit(limit)
        .offset(offset)
        .all()
    )

    return [
        {
            "id": r.id,
            "resume_name": r.resume_name,
            "ats_score": r.ats_score,
            "similarity_score": r.similarity_score,
            "ai_score": r.ai_score,
            "readability_score": r.readability_score,
            "tone_scores": _safe_json(r.tone),
            "final_score": r.final_score,
            "recommended_roles": _safe_json(r.recommended_roles, list_field=True),
            "confidence_scores": _safe_json(r.confidence_scores, list_field=True),
            "missing_skills": _safe_json(r.missing_skills, list_field=True),
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in records
    ]


# ==========================================================
# 📊 USER STATS
# ==========================================================
@router.get("/stats", tags=["History"])
def get_user_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(AnalysisHistory)
        .filter(AnalysisHistory.user_id == current_user.id)
        .all()
    )

    if not records:
        return {
            "count": 0,
            "avg_ats_score": 0.0,
            "avg_readability_score": 0.0,
            "avg_final_score": 0.0,
            "best_score": 0.0,
            "tone_distribution": {"formal": 0, "confident": 0, "team": 0},
            "top_roles_percent": {},
            "last_updated": datetime.now(timezone.utc).isoformat(),
            "message": "No records found for user.",
        }

    total = len(records)
    avg_ats = sum((r.ats_score or 0) for r in records) / total
    avg_read = sum((r.readability_score or 0) for r in records) / total
    avg_final = sum((r.final_score or 0) for r in records) / total
    best_score = max((r.ats_score or 0) for r in records)

    tone_keys = ["formal", "confident", "team"]
    tone_totals = {k: 0.0 for k in tone_keys}
    tone_counts = {k: 0 for k in tone_keys}

    for r in records:
        tone = _safe_json(r.tone)
        for k in tone_keys:
            if k in tone:
                tone_totals[k] += float(tone[k])
                tone_counts[k] += 1

    tone_avg = {
        k: round(tone_totals[k] / tone_counts[k], 2) if tone_counts[k] > 0 else 0
        for k in tone_keys
    }

    role_counts: Dict[str, int] = {}
    for r in records:
        roles = _safe_json(r.recommended_roles)
        if isinstance(roles, list):
            for role in roles:
                role_counts[role] = role_counts.get(role, 0) + 1

    total_roles = sum(role_counts.values()) or 1
    role_percent = {
        role: round((count / total_roles) * 100, 2)
        for role, count in sorted(role_counts.items(), key=lambda x: x[1], reverse=True)
    }

    last_updated = max(
        (r.created_at for r in records if r.created_at),
        default=datetime.now(timezone.utc),
    )

    return {
        "count": total,
        "avg_ats_score": round(avg_ats, 2),
        "avg_readability_score": round(avg_read, 2),
        "avg_final_score": round(avg_final, 2),
        "best_score": round(best_score, 2),
        "tone_distribution": tone_avg,
        "top_roles_percent": role_percent,
        "last_updated": last_updated.isoformat(),
    }


# ==========================================================
# 🧹 CLEAR HISTORY
# ==========================================================
@router.delete("/clear", tags=["History"])
def clear_user_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = (
        db.query(AnalysisHistory)
        .filter(AnalysisHistory.user_id == current_user.id)
        .delete()
    )
    db.commit()

    return {
        "message": f"🧹 Cleared {deleted} analysis records.",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# ==========================================================
# 🧩 SAFE JSON PARSER
# ==========================================================
def _safe_json(value, list_field: bool = False):
    """Safely parse a JSON string or return the value as-is.
    Returns [] (not {}) as the default when list_field=True."""
    default = [] if list_field else {}
    if not value:
        return default
    if isinstance(value, (dict, list)):
        return value
    try:
        return json.loads(value)
    except Exception:
        try:
            return json.loads(value.replace("'", '"'))
        except Exception:
            return default


# ==========================================================
# 📉 RISK SCORE TREND (Resume Evolution)
# NOTE: Must be declared BEFORE /{analysis_id} wildcard route
# ==========================================================
@router.get("/risk-trend", tags=["History"])
def get_risk_trend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(AnalysisHistory)
        .filter(AnalysisHistory.user_id == current_user.id)
        .order_by(AnalysisHistory.created_at.asc())
        .all()
    )

    trend = []

    for r in records:
        ats = r.ats_score or 0
        sim = r.similarity_score or 0
        ai = r.ai_score or 0

        risk_score = round(
            100 - (0.4 * ats + 0.3 * sim + 0.3 * ai), 2
        )

        if risk_score <= 30:
            label = "Low"
        elif risk_score <= 60:
            label = "Medium"
        else:
            label = "High"

        trend.append({
            "version": r.resume_version,
            "risk_score": risk_score,
            "risk_level": label,
            "created_at": r.created_at.isoformat()
        })

    return {
        "count": len(trend),
        "trend": trend
    }


# ==========================================================
# 📄 SINGLE REPORT
# NOTE: Must be declared AFTER specific named sub-routes
# ==========================================================
@router.get("/{analysis_id}", tags=["History"])
def get_single_history(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    record = (
        db.query(AnalysisHistory)
        .filter(
            AnalysisHistory.id == analysis_id,
            AnalysisHistory.user_id == current_user.id,
        )
        .first()
    )

    if not record:
        raise HTTPException(status_code=404, detail="Analysis record not found")

    return {
        "id": record.id,
        "resume_name": record.resume_name,
        "ats_score": record.ats_score,
        "similarity_score": record.similarity_score,
        "ai_score": record.ai_score,
        "readability_score": record.readability_score,
        "tone_scores": _safe_json(record.tone),
        "final_score": record.final_score,
        "recommended_roles": _safe_json(record.recommended_roles, list_field=True),
        "confidence_scores": _safe_json(record.confidence_scores, list_field=True),
        "matched_skills": _safe_json(record.matched_skills, list_field=True),
        "missing_skills": _safe_json(record.missing_skills, list_field=True),
        "suggestions": _safe_json(record.suggestions, list_field=True),
        "created_at": record.created_at.isoformat() if record.created_at else None,
    }
