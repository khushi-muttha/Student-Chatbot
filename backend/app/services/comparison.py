import json
import asyncio
import logging
from typing import List

from app.services.rag_chain import get_openai_client, generate_answer
from app.services.confidence import compute_confidence
from app.services.vector_store import query_chunks
from app.config import settings
from app.schemas.comparison import (
    ComparisonResponse,
    DocumentAnswer,
)
from app.prompts.comparison import COMPARISON_PROMPT, KEY_POINTS_PROMPT

logger = logging.getLogger(__name__)


async def extract_key_points(answer: str) -> List[str]:
    """Extract key points from an answer."""
    try:
        client = get_openai_client()
        prompt = KEY_POINTS_PROMPT.format(answer=answer)
        response = await client.chat.completions.create(
            model=settings.llm_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.0,
            max_tokens=300,
        )
        text = response.choices[0].message.content or "[]"
        start = text.find("[")
        end = text.rfind("]") + 1
        if start >= 0 and end > start:
            return json.loads(text[start:end])
        return []
    except Exception as e:
        logger.error(f"Key points extraction failed: {e}")
        return []


async def compare_documents(
    question: str, document_ids: List[str]
) -> ComparisonResponse:
    """Compare answers from multiple documents side by side."""

    # Step 1: Run isolated RAG per document in parallel
    async def get_doc_answer(doc_id: str) -> DocumentAnswer:
        response = await generate_answer(
            question=question,
            document_ids=[doc_id],
        )
        key_points = await extract_key_points(response.answer)
        return DocumentAnswer(
            document_id=doc_id,
            filename=response.sources[0].filename if response.sources else "Unknown",
            answer=response.answer,
            sources=response.sources,
            confidence=response.confidence,
            key_points=key_points,
        )

    tasks = [get_doc_answer(doc_id) for doc_id in document_ids]
    answers = await asyncio.gather(*tasks)

    # Step 2: Synthesize comparison
    doc_answers_text = ""
    for i, ans in enumerate(answers):
        doc_answers_text += f"\nDocument {i + 1} ({ans.filename}):\n"
        doc_answers_text += f"Answer: {ans.answer}\n"
        doc_answers_text += f"Key points: {', '.join(ans.key_points)}\n"

    try:
        client = get_openai_client()
        prompt = COMPARISON_PROMPT.format(
            num_docs=len(document_ids),
            question=question,
            document_answers=doc_answers_text,
        )
        response = await client.chat.completions.create(
            model=settings.llm_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            max_tokens=1000,
        )
        text = response.choices[0].message.content or "{}"
        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            synthesis_data = json.loads(text[start:end])
        else:
            synthesis_data = {}
    except Exception as e:
        logger.error(f"Comparison synthesis failed: {e}")
        synthesis_data = {}

    return ComparisonResponse(
        question=question,
        answers=list(answers),
        synthesis=synthesis_data.get("synthesis", "Unable to generate comparison."),
        similarities=synthesis_data.get("similarities", []),
        differences=synthesis_data.get("differences", []),
        recommendation=synthesis_data.get("recommendation"),
    )
