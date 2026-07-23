# backend/app/routers/skill_gap_routes.py
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from app.database import get_db, User
from app.auth import get_current_user
from app.services import skill_gap_service
from app.limiter_config import limiter

router = APIRouter(prefix="/skill-gap", tags=["Skill Gap"])


@router.get("/roles")
def roles(
    q: str = Query("", description="Search query for target-role picker"),
    current_user: User = Depends(get_current_user),
):
    """Search the role database (2000+ roles) for the target-role picker."""
    return {"status": "success", "roles": skill_gap_service.search_roles(q, limit=20)}


@router.get("")
def skill_gap(
    role: str = Query(None, description="Optional explicit target role"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Skill-gap heatmap + learning path for the user's target role.
    Falls back to their saved Career Goal / profile target when `role` is omitted.
    """
    return skill_gap_service.compute_skill_gap(current_user.id, db, requested_role=role)


@router.get("/learning-resources")
@limiter.limit("10/minute")
async def learning_resources(
    request: Request,
    skill: str = Query(..., description="Skill to generate learning resources for"),
    role: str = Query("Software Engineer", description="Target role context"),
    current_user: User = Depends(get_current_user),
):
    from app.services.learning_path_service import generate_learning_resources
    try:
        resources = await generate_learning_resources(skill, role)
        return {"status": "success", "skill": skill, "resources": resources}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
