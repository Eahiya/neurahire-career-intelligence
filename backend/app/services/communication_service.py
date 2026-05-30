# backend/app/services/communication_service.py
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified
from app.db.models import CommunicationDraft

def get_drafts(user_id: int, db: Session) -> dict:
    """Fetches all communication drafts for the authenticated candidate."""
    drafts = db.query(CommunicationDraft).filter(
        CommunicationDraft.user_id == user_id
    ).order_by(CommunicationDraft.created_at.desc()).all()

    return {
        "status": "success",
        "drafts": [{
            "id": d.id,
            "title": d.title,
            "type": d.type,
            "company": d.company,
            "role": d.role,
            "content": d.content,
            "created_at": d.created_at.isoformat(),
            "edited": d.edited,
            "edit_history": d.edit_history or []
        } for d in drafts]
    }

def create_draft(user_id: int, data: dict, db: Session) -> dict:
    """Creates a new communication draft card in the workspace ledger."""
    title = data.get("title")
    type_ = data.get("type", "follow-up")
    company = data.get("company", "")
    role = data.get("role", "")
    content = data.get("content", "")

    if not title:
        raise ValueError("Draft title is required.")
    if not content:
        raise ValueError("Draft message content is required.")

    new_d = CommunicationDraft(
        user_id=user_id,
        title=title,
        type=type_,
        company=company,
        role=role,
        content=content,
        edited=False,
        edit_history=[]
    )
    db.add(new_d)
    db.commit()
    db.refresh(new_d)

    return {
        "status": "success",
        "draft": {
            "id": new_d.id,
            "title": new_d.title,
            "type": new_d.type,
            "company": new_d.company,
            "role": new_d.role,
            "content": new_d.content,
            "created_at": new_d.created_at.isoformat(),
            "edited": new_d.edited,
            "edit_history": new_d.edit_history or []
        }
    }

def update_draft(user_id: int, draft_id: int, data: dict, db: Session) -> dict:
    """Updates an existing draft card, maintaining an audit trail history log."""
    draft = db.query(CommunicationDraft).filter(
        CommunicationDraft.user_id == user_id,
        CommunicationDraft.id == draft_id
    ).first()

    if not draft:
        raise ValueError("Communication draft not found.")

    new_content = data.get("content")
    if new_content is not None and new_content != draft.content:
        # Prepend to edit history
        history = list(draft.edit_history or [])
        history.append({
            "content": draft.content,
            "edited_at": datetime.now(timezone.utc).isoformat()
        })
        draft.edit_history = history
        flag_modified(draft, "edit_history")
        draft.content = new_content
        draft.edited = True

    if "title" in data:
        draft.title = data["title"]
    if "type" in data:
        draft.type = data["type"]
    if "company" in data:
        draft.company = data["company"]
    if "role" in data:
        draft.role = data["role"]

    db.commit()
    db.refresh(draft)

    return {
        "status": "success",
        "draft": {
            "id": draft.id,
            "title": draft.title,
            "type": draft.type,
            "company": draft.company,
            "role": draft.role,
            "content": draft.content,
            "created_at": draft.created_at.isoformat(),
            "edited": draft.edited,
            "edit_history": draft.edit_history or []
        }
    }

def delete_draft(user_id: int, draft_id: int, db: Session) -> dict:
    """Surgically deletes a communication draft card."""
    draft = db.query(CommunicationDraft).filter(
        CommunicationDraft.user_id == user_id,
        CommunicationDraft.id == draft_id
    ).first()

    if not draft:
        raise ValueError("Communication draft not found.")

    db.delete(draft)
    db.commit()

    return {
        "status": "success",
        "message": "Draft deleted successfully."
    }
