import json
import logging
from typing import List, Optional
from datetime import datetime
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession


from app.models.session import ChatSession, ChatMessage
from app.services.rag_chain import get_openai_client
from app.config import settings
from app.prompts.rag_qa import TITLE_GENERATION_PROMPT

logger = logging.getLogger(__name__)


async def create_session(
    session: AsyncSession,
    title: Optional[str] = None,
    document_ids: Optional[List[str]] = None,
    session_id: Optional[str] = None,
) -> ChatSession:
    """Create a new chat session."""
    chat_session = ChatSession(
        title=title,
        document_ids=json.dumps(document_ids or []),
    )
    if session_id:
        chat_session.id = session_id
    session.add(chat_session)
    await session.commit()
    await session.refresh(chat_session)
    return chat_session


async def get_sessions(session: AsyncSession) -> List[ChatSession]:
    """Get all chat sessions ordered by most recent."""
    result = await session.execute(
        select(ChatSession).order_by(ChatSession.updated_at.desc())
    )
    return list(result.scalars().all())


async def get_session(session: AsyncSession, session_id: str) -> Optional[ChatSession]:
    """Get a single session by ID."""
    result = await session.execute(
        select(ChatSession).where(ChatSession.id == session_id)
    )
    return result.scalar_one_or_none()


async def get_session_messages(
    session: AsyncSession, session_id: str
) -> List[ChatMessage]:
    """Get all messages for a session."""
    result = await session.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
    )
    return list(result.scalars().all())


async def add_message(
    session: AsyncSession,
    session_id: str,
    role: str,
    content: str,
    sources: Optional[str] = None,
    confidence_score: Optional[float] = None,
    confidence_breakdown: Optional[str] = None,
) -> ChatMessage:
    """Add a message to a session."""
    message = ChatMessage(
        session_id=session_id,
        role=role,
        content=content,
        sources=sources,
        confidence_score=confidence_score,
        confidence_breakdown=confidence_breakdown,
    )
    session.add(message)

    # Update session timestamp
    result = await session.execute(
        select(ChatSession).where(ChatSession.id == session_id)
    )
    chat_session = result.scalar_one_or_none()
    if chat_session:
        chat_session.updated_at = datetime.utcnow()
        session.add(chat_session)

    await session.commit()
    await session.refresh(message)
    return message


async def auto_title_session(
    session: AsyncSession, session_id: str, first_question: str
):
    """Auto-generate a session title from the first question."""
    try:
        client = get_openai_client()
        prompt = TITLE_GENERATION_PROMPT.format(question=first_question)
        response = await client.chat.completions.create(
            model=settings.llm_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=20,
        )
        title = response.choices[0].message.content.strip()[:50]

        result = await session.execute(
            select(ChatSession).where(ChatSession.id == session_id)
        )
        chat_session = result.scalar_one_or_none()
        if chat_session and not chat_session.title:
            chat_session.title = title
            session.add(chat_session)
            await session.commit()
    except Exception as e:
        logger.error(f"Auto-title failed: {e}")


async def delete_session(session: AsyncSession, session_id: str):
    """Delete a session and all its messages."""
    # Delete messages
    result = await session.execute(
        select(ChatMessage).where(ChatMessage.session_id == session_id)
    )
    messages = result.scalars().all()
    for msg in messages:
        await session.delete(msg)

    # Delete session
    result = await session.execute(
        select(ChatSession).where(ChatSession.id == session_id)
    )
    chat_session = result.scalar_one_or_none()
    if chat_session:
        await session.delete(chat_session)

    await session.commit()
