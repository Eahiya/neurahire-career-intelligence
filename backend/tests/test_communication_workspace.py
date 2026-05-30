# backend/tests/test_communication_workspace.py
import pytest
import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.db.models import CommunicationDraft

client = TestClient(app)

@pytest.fixture(scope="module")
def random_user():
    """Create a temporary registered user for clean communication workspace testing."""
    email = f"comm_user_{uuid.uuid4()}@example.com"
    client.post("/api/auth/register", data={"name": "Comm User", "email": email, "password": "p"})
    login_res = client.post("/api/auth/login", data={"email": email, "password": "p"}).json()
    return {"token": login_res["token"], "user_id": login_res["user_id"]}

def test_comm_auth_required():
    """Verify unauthorized communication calls are rejected."""
    response = client.get("/api/communications")
    assert response.status_code == 401

def test_comm_empty_drafts(random_user):
    """Verify clean ledger for users with zero saved drafts."""
    response = client.get(
        "/api/communications",
        headers={"Authorization": f"Bearer {random_user['token']}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "success"
    assert res_data["drafts"] == []

def test_comm_save_multiple_drafts(random_user):
    """Verify saving various communication draft types (follow-up, thank-you, networking)."""
    headers = {"Authorization": f"Bearer {random_user['token']}"}

    d1 = {
        "title": "Follow Up: Google ML Intern",
        "type": "follow-up",
        "company": "Google",
        "role": "ML Intern",
        "content": "Hi, I am following up on my application."
    }

    d2 = {
        "title": "Thank You: Meta SWE Interview",
        "type": "thank-you",
        "company": "Meta",
        "role": "Software Engineer",
        "content": "Hi, thank you for the wonderful interview today."
    }

    # Save first
    res1 = client.post("/api/communications", json=d1, headers=headers)
    assert res1.status_code == 200
    assert res1.json()["status"] == "success"

    # Save second
    res2 = client.post("/api/communications", json=d2, headers=headers)
    assert res2.status_code == 200
    assert res2.json()["status"] == "success"

    # Fetch all
    fetch_res = client.get("/api/communications", headers=headers)
    assert fetch_res.status_code == 200
    drafts = fetch_res.json()["drafts"]
    assert len(drafts) == 2
    
    # Sort order is created_at desc, so the last created (Meta thank-you) is first
    assert drafts[0]["company"] == "Meta"
    assert drafts[0]["type"] == "thank-you"
    assert drafts[1]["company"] == "Google"
    assert drafts[1]["type"] == "follow-up"

def test_comm_edit_history_trail(random_user):
    """Verify that editing drafts registers edit flags and maintains historical content logs."""
    headers = {"Authorization": f"Bearer {random_user['token']}"}

    payload = {
        "title": "Networking: OpenAI Researcher",
        "type": "networking",
        "company": "OpenAI",
        "role": "AI Researcher",
        "content": "Original networking greeting pitch."
    }

    # Save original draft
    save_res = client.post("/api/communications", json=payload, headers=headers)
    draft_id = save_res.json()["draft"]["id"]

    # Perform Edit 1
    edit1 = {"content": "Edited pitch version 1."}
    edit_res = client.patch(f"/api/communications/{draft_id}", json=edit1, headers=headers)
    assert edit_res.status_code == 200
    d = edit_res.json()["draft"]
    assert d["edited"] is True
    assert len(d["edit_history"]) == 1
    assert d["edit_history"][0]["content"] == "Original networking greeting pitch."

    # Perform Edit 2
    edit2 = {"content": "Final highly optimized researcher outreach."}
    edit_res2 = client.patch(f"/api/communications/{draft_id}", json=edit2, headers=headers)
    d2 = edit_res2.json()["draft"]
    assert len(d2["edit_history"]) == 2
    assert d2["edit_history"][0]["content"] == "Original networking greeting pitch."
    assert d2["edit_history"][1]["content"] == "Edited pitch version 1."

def test_comm_delete_draft(random_user):
    """Verify drafts can be deleted cleanly."""
    headers = {"Authorization": f"Bearer {random_user['token']}"}

    payload = {
        "title": "Delete Target",
        "content": "To be removed."
    }

    save_res = client.post("/api/communications", json=payload, headers=headers)
    draft_id = save_res.json()["draft"]["id"]

    # Delete
    del_res = client.delete(f"/api/communications/{draft_id}", headers=headers)
    assert del_res.status_code == 200
    
    # Query database directly to confirm deletion
    db = SessionLocal()
    try:
        deleted = db.query(CommunicationDraft).filter(CommunicationDraft.id == draft_id).first()
        assert deleted is None
    finally:
        db.close()
