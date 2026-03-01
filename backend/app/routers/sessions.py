import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_session
from app.schemas.session import (
    SessionCreate,
    SessionResponse,
    MessageResponse,
    SessionHistoryResponse,
)
from app.services.session_manager import (
    create_session,
    get_sessions,
    get_session as get_chat_session,
    get_session_messages,
    delete_session,
)

router = APIRouter(prefix="/api/v1/chat/sessions", tags=["sessions"])


@router.post("", response_model=SessionResponse)
async def create_new_session(
    request: SessionCreate,
    session: AsyncSession = Depends(get_session),
):
    """Create a new chat session."""
    chat_session = await create_session(
        session,
        title=request.title,
        document_ids=request.document_ids,
    )
    return SessionResponse(
        id=chat_session.id,
        title=chat_session.title,
        document_ids=json.loads(chat_session.document_ids),
        created_at=chat_session.created_at,
        updated_at=chat_session.updated_at,
    )


@router.get("", response_model=List[SessionResponse])
async def list_sessions(session: AsyncSession = Depends(get_session)):
    """List all chat sessions."""
    sessions = await get_sessions(session)
    return [
        SessionResponse(
            id=s.id,
            title=s.title,
            document_ids=json.loads(s.document_ids),
            created_at=s.created_at,
            updated_at=s.updated_at,
        )
        for s in sessions
    ]


@router.get("/{session_id}", response_model=SessionHistoryResponse)
async def get_session_history(
    session_id: str,
    session: AsyncSession = Depends(get_session),
):
    """Get a session with its full message history."""
    chat_session = await get_chat_session(session, session_id)
    if not chat_session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = await get_session_messages(session, session_id)

    return SessionHistoryResponse(
        session=SessionResponse(
            id=chat_session.id,
            title=chat_session.title,
            document_ids=json.loads(chat_session.document_ids),
            created_at=chat_session.created_at,
            updated_at=chat_session.updated_at,
        ),
        messages=[
            MessageResponse(
                id=msg.id,
                role=msg.role,
                content=msg.content,
                sources=msg.sources,
                confidence_score=msg.confidence_score,
                created_at=msg.created_at,
            )
            for msg in messages
        ],
    )


@router.delete("/{session_id}")
async def delete_chat_session(
    session_id: str,
    session: AsyncSession = Depends(get_session),
):
    """Delete a session and all its messages."""
    chat_session = await get_chat_session(session, session_id)
    if not chat_session:
        raise HTTPException(status_code=404, detail="Session not found")

    await delete_session(session, session_id)
    return {"message": "Session deleted successfully"}
