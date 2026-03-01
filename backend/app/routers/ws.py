import json
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.db.database import async_session
from app.services.rag_chain import stream_answer
from app.services.session_manager import (
    add_message,
    get_session_messages,
    get_session,
    create_session,
    auto_title_session,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["websocket"])


@router.websocket("/api/v1/ws/chat/{session_id}")
async def websocket_chat(websocket: WebSocket, session_id: str):
    """WebSocket endpoint for streaming Q&A."""
    await websocket.accept()

    try:
        async with async_session() as session:
            # Validate session exists, auto-create if not found
            chat_session = await get_session(session, session_id)
            if not chat_session:
                chat_session = await create_session(session, session_id=session_id)
                logger.info(f"Auto-created session {session_id} on WebSocket connect")

        while True:
            # Receive question from client
            data = await websocket.receive_json()

            if data.get("type") != "question":
                continue

            question = data.get("content", "").strip()
            document_ids = data.get("document_ids")

            if not question:
                await websocket.send_json(
                    {"type": "error", "data": "Empty question"}
                )
                continue

            async with async_session() as session:
                # Get chat history
                messages = await get_session_messages(session, session_id)
                chat_history = [
                    {"role": msg.role, "content": msg.content}
                    for msg in messages[-10:]
                ]

                # Save user message
                await add_message(session, session_id, "user", question)

                # Auto-title on first message
                if len(messages) == 0:
                    await auto_title_session(session, session_id, question)

            # Stream the answer
            full_answer = ""
            sources_data = []
            confidence_data = {}

            async for event in stream_answer(
                question=question,
                document_ids=document_ids,
                chat_history=chat_history,
            ):
                event_type = event.get("type")

                if event_type == "stream_token":
                    full_answer += event.get("token", "")

                if event_type == "sources":
                    sources_data = event.get("data", [])

                if event_type == "confidence":
                    confidence_data = event.get("data", {})

                # Send event to client
                await websocket.send_json(event)

            # Save assistant message to DB
            async with async_session() as session:
                await add_message(
                    session,
                    session_id,
                    "assistant",
                    full_answer,
                    sources=json.dumps(sources_data),
                    confidence_score=confidence_data.get("overall"),
                    confidence_breakdown=json.dumps(confidence_data),
                )

    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for session {session_id}")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        try:
            await websocket.send_json({"type": "error", "data": str(e)})
        except Exception:
            pass
