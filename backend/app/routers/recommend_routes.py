# backend/app/routers/recommend_routes.py

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from app.limiter_config import limiter, anon_stricter
from app.utils.request_limits import MAX_LONG_TEXT
from typing import List, Dict

from app.services.role_recommender import recommend_roles

router = APIRouter(prefix="/recommend_roles", tags=["Recommendations"])


# ================================
# 📦 Request & Response Models
# ================================
class RoleRecommendRequest(BaseModel):
    resume_text: str = Field(..., max_length=MAX_LONG_TEXT)


class RoleRecommendResponse(BaseModel):
    recommended_roles: List[str]
    confidence_scores: Dict[str, float]


# ================================
# 🚀 API Endpoint
# ================================
@router.post("/recommend_roles", response_model=RoleRecommendResponse)
@limiter.limit(anon_stricter("30/minute", "10/minute"))
def recommend_role(request: Request, data: RoleRecommendRequest):
    """
    Suggest relevant job roles based on extracted resume skills.
    """
    try:
        roles, confidences = recommend_roles(data.resume_text)
        return {
            "recommended_roles": roles,
            "confidence_scores": confidences
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Role recommendation failed: {e}")
