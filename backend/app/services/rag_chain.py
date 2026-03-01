import json
import logging
from typing import List, Optional, AsyncGenerator
from openai import AsyncOpenAI

from app.config import settings
from app.services.vector_store import query_chunks
from app.schemas.chat import SourcePassage, ChatResponse, ConfidenceBreakdown
from app.prompts.rag_qa import RAG_QA_PROMPT, FOLLOW_UP_PROMPT

logger = logging.getLogger(__name__)

_client = None

# OpenAI-compatible endpoints for different providers
PROVIDER_URLS = {
    "groq": "https://api.groq.com/openai/v1",
    "gemini": "https://generativelanguage.googleapis.com/v1beta/openai/",
}


def get_openai_client() -> AsyncOpenAI:
    """Get the LLM client. Supports Groq (free), Gemini (free), and OpenAI (paid)."""
    global _client
    if _client is None:
        provider = settings.llm_provider
        base_url = PROVIDER_URLS.get(provider)
        if base_url:
            _client = AsyncOpenAI(
                api_key=settings.llm_api_key,
                base_url=base_url,
            )
        else:
            _client = AsyncOpenAI(api_key=settings.openai_api_key)
        logger.info(f"Using {provider} LLM (model: {settings.llm_model})")
    return _client


def build_context(chunks: List[dict]) -> str:
    """Format retrieved chunks into context string with source numbers."""
    context_parts = []
    for i, chunk in enumerate(chunks):
        meta = chunk["metadata"]
        page_info = f" (Page {meta['page_number']})" if meta.get("page_number", -1) > 0 else ""
        section_info = f" [{meta['section_header']}]" if meta.get("section_header") else ""
        context_parts.append(
            f"[Source {i + 1}] {meta['filename']}{page_info}{section_info}:\n{chunk['text']}"
        )
    return "\n\n---\n\n".join(context_parts)


def build_chat_history(messages: List[dict]) -> str:
    """Format recent chat messages as history string."""
    if not messages:
        return "No previous conversation."
    parts = []
    for msg in messages[-10:]:
        role = "Student" if msg["role"] == "user" else "Assistant"
        parts.append(f"{role}: {msg['content']}")
    return "\n".join(parts)


async def generate_answer(
    question: str,
    document_ids: Optional[List[str]] = None,
    chat_history: Optional[List[dict]] = None,
) -> ChatResponse:
    """Run the full RAG pipeline and return a complete response."""
    # Step 1: Retrieve relevant chunks
    chunks = await query_chunks(
        question=question,
        top_k=settings.retrieval_top_k,
        document_ids=document_ids,
    )

    # Step 2: Check retrieval quality gate
    if not chunks or max(c["relevance_score"] for c in chunks) < 0.25:
        return ChatResponse(
            message_id="",
            answer="I couldn't find relevant information in your documents to answer this question. Try rephrasing or uploading additional materials.",
            sources=[],
            confidence=ConfidenceBreakdown(
                retrieval_relevance=0.0,
                source_coverage=0.0,
                answer_consistency=0.0,
                overall=0.0,
                verdict="uncertain",
            ),
        )

    # Step 3: Build prompt
    context = build_context(chunks)
    history = build_chat_history(chat_history or [])
    prompt = RAG_QA_PROMPT.format(
        context=context,
        chat_history=history,
        question=question,
    )

    # Step 4: Generate answer
    client = get_openai_client()
    response = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
    )
    answer = response.choices[0].message.content or ""

    # Step 5: Build sources
    sources = []
    for i, chunk in enumerate(chunks):
        meta = chunk["metadata"]
        sources.append(SourcePassage(
            document_id=meta["document_id"],
            filename=meta["filename"],
            page_number=meta["page_number"] if meta.get("page_number", -1) > 0 else None,
            section_header=meta.get("section_header") or None,
            text=chunk["text"][:500],
            relevance_score=round(chunk["relevance_score"], 3),
        ))

    # Step 6: Generate follow-up suggestions
    follow_ups = await generate_follow_ups(question, answer)

    return ChatResponse(
        message_id="",
        answer=answer,
        sources=sources,
        confidence=ConfidenceBreakdown(
            retrieval_relevance=0.0,
            source_coverage=0.0,
            answer_consistency=0.0,
            overall=0.0,
            verdict="medium",
        ),
        follow_up_suggestions=follow_ups,
    )


async def stream_answer(
    question: str,
    document_ids: Optional[List[str]] = None,
    chat_history: Optional[List[dict]] = None,
) -> AsyncGenerator:
    """Stream the RAG answer token by token. Yields dicts with type and data."""
    # Step 1: Retrieve
    chunks = await query_chunks(
        question=question,
        top_k=settings.retrieval_top_k,
        document_ids=document_ids,
    )

    # Quality gate
    if not chunks or max(c["relevance_score"] for c in chunks) < 0.25:
        yield {"type": "stream_start", "message_id": ""}
        yield {"type": "stream_token", "token": "I couldn't find relevant information in your documents to answer this question. Try rephrasing or uploading additional materials."}
        yield {"type": "stream_end"}
        yield {"type": "sources", "data": []}
        yield {
            "type": "confidence",
            "data": {"retrieval_relevance": 0, "source_coverage": 0, "answer_consistency": 0, "overall": 0, "verdict": "uncertain"},
        }
        return

    # Step 2: Build prompt
    context = build_context(chunks)
    history = build_chat_history(chat_history or [])
    prompt = RAG_QA_PROMPT.format(
        context=context,
        chat_history=history,
        question=question,
    )

    # Step 3: Stream response
    client = get_openai_client()
    yield {"type": "stream_start", "message_id": ""}

    full_answer = ""
    stream = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        stream=True,
    )

    async for chunk in stream:
        if chunk.choices and chunk.choices[0].delta.content:
            token = chunk.choices[0].delta.content
            full_answer += token
            yield {"type": "stream_token", "token": token}

    yield {"type": "stream_end"}

    # Step 4: Send sources
    sources = []
    for i, chunk_data in enumerate(chunks):
        meta = chunk_data["metadata"]
        sources.append({
            "document_id": meta["document_id"],
            "filename": meta["filename"],
            "page_number": meta["page_number"] if meta.get("page_number", -1) > 0 else None,
            "section_header": meta.get("section_header") or None,
            "text": chunk_data["text"][:500],
            "relevance_score": round(chunk_data["relevance_score"], 3),
        })
    yield {"type": "sources", "data": sources}

    # Step 5: Compute confidence (will be enhanced later with full scoring)
    avg_relevance = sum(c["relevance_score"] for c in chunks) / len(chunks)
    yield {
        "type": "confidence",
        "data": {
            "retrieval_relevance": round(avg_relevance, 3),
            "source_coverage": 0.0,
            "answer_consistency": 0.0,
            "overall": round(avg_relevance * 0.3, 3),
            "verdict": "medium",
        },
    }

    # Step 6: Follow-up suggestions
    follow_ups = await generate_follow_ups(question, full_answer)
    yield {"type": "suggestions", "data": follow_ups}


async def generate_follow_ups(question: str, answer: str) -> List[str]:
    """Generate follow-up question suggestions."""
    try:
        client = get_openai_client()
        prompt = FOLLOW_UP_PROMPT.format(question=question, answer=answer)
        response = await client.chat.completions.create(
            model=settings.llm_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=200,
        )
        text = response.choices[0].message.content or ""
        return [line.strip() for line in text.strip().split("\n") if line.strip()][:3]
    except Exception as e:
        logger.error(f"Error generating follow-ups: {e}")
        return []
