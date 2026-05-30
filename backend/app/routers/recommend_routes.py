# backend/app/routers/recommend_routes.py

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict

from app.services.role_recommender import recommend_roles

router = APIRouter(prefix="/recommend_roles", tags=["Recommendations"])


# ================================
# 📦 Request & Response Models
# ================================
class RoleRecommendRequest(BaseModel):
    resume_text: str


class RoleRecommendResponse(BaseModel):
    recommended_roles: List[str]
    confidence_scores: Dict[str, float]


# ================================
# 🚀 API Endpoint
# ================================
@router.post("/recommend_roles", response_model=RoleRecommendResponse)
def recommend_role(data: RoleRecommendRequest):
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
