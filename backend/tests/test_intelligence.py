# backend/tests/test_intelligence.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal, User
from app.db.models import AnalysisHistory, IntelligenceMetadata

client = TestClient(app)

@pytest.fixture(scope="module")
def shared_user():
    """Shared user and token to avoid rate limits."""
    email = f"shared_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Shared User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_intelligence_auth_required():
    """Verify that unauthorized access is blocked."""
    response = client.get("/api/internal/intelligence/smart-match-preview/1")
    assert response.status_code == 401

def test_intelligence_ownership_check():
    """Verify that a user cannot view intelligence for another user's analysis."""
    email_a = f"a_{uuid.uuid4()}@example.com"
    email_b = f"b_{uuid.uuid4()}@example.com"
    
    client.post("/api/auth/register", data={"name": "A", "email": email_a, "password": "p"})
    client.post("/api/auth/register", data={"name": "B", "email": email_b, "password": "p"})
    
    res_b = client.post("/api/auth/login", data={"email": email_b, "password": "p"}).json()
    token_b = res_b["token"]
    
    with SessionLocal() as db:
        user_a = db.query(User).filter(User.email == email_a).first()
        history = AnalysisHistory(user_id=user_a.id, resume_name="test.pdf", final_score=80.0)
        db.add(history)
        db.commit()
        db.refresh(history)
        analysis_id = history.id

    response = client.get(
        f"/api/internal/intelligence/smart-match-preview/{analysis_id}",
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert response.status_code == 403

def test_intelligence_not_found(shared_user):
    """Verify 404 for non-existent analysis."""
    response = client.get(
        "/api/internal/intelligence/smart-match-preview/999999",
        headers={"Authorization": f"Bearer {shared_user['token']}"}
    )
    assert response.status_code == 404

def test_intelligence_processing_state(shared_user):
    """Verify 'processing' status when metadata is missing."""
    with SessionLocal() as db:
        history = AnalysisHistory(user_id=shared_user["user_id"], resume_name="test.pdf", final_score=80.0)
        db.add(history)
        db.commit()
        db.refresh(history)
        analysis_id = history.id
        
    response = client.get(
        f"/api/internal/intelligence/smart-match-preview/{analysis_id}",
        headers={"Authorization": f"Bearer {shared_user['token']}"}
    )
    assert response.status_code == 200
    assert response.json()["status"] == "processing"
