from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_session
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.rag_chain import generate_answer
from app.services.session_manager import (
    add_message,
    get_session_messages,
    auto_title_session,
)

router = APIRouter(prefix="/api/v1/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    session: AsyncSession = Depends(get_session),
):
    """Send a question and get a complete answer (non-streaming)."""
    # Get chat history
    messages = await get_session_messages(session, request.session_id)
    chat_history = [
        {"role": msg.role, "content": msg.content}
        for msg in messages[-10:]
    ]

    # Save user message
    await add_message(session, request.session_id, "user", request.question)

    # Check if this is the first message for auto-titling
    if len(messages) == 0:
        await auto_title_session(session, request.session_id, request.question)

    # Generate answer
    response = await generate_answer(
        question=request.question,
        document_ids=request.document_ids,
        chat_history=chat_history,
    )

    # Save assistant message
    import json
    sources_json = json.dumps([s.model_dump() for s in response.sources])
    confidence_json = json.dumps(response.confidence.model_dump())

    msg = await add_message(
        session,
        request.session_id,
        "assistant",
        response.answer,
        sources=sources_json,
        confidence_score=response.confidence.overall,
        confidence_breakdown=confidence_json,
    )
    response.message_id = msg.id

    return response
