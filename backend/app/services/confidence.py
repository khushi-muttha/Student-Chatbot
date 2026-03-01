import json
import asyncio
import logging
from typing import List

from app.services.rag_chain import get_openai_client
from app.config import settings
from app.schemas.chat import ConfidenceBreakdown
from app.prompts.confidence_eval import GROUNDING_CHECK_PROMPT, CONSISTENCY_CHECK_PROMPT
from app.prompts.rag_qa import RAG_QA_PROMPT

logger = logging.getLogger(__name__)


def score_retrieval_relevance(chunks: List[dict]) -> float:
    """Score based on cosine similarity of retrieved chunks (no LLM call)."""
    if not chunks:
        return 0.0
    weights = [1 / (i + 1) for i in range(len(chunks))]
    scores = [c["relevance_score"] for c in chunks]
    weighted_sum = sum(s * w for s, w in zip(scores, weights))
    total_weight = sum(weights)
    score = weighted_sum / total_weight

    if max(scores) < 0.3:
        score = min(score, 0.2)

    return round(min(max(score, 0.0), 1.0), 3)


async def score_source_coverage(answer: str, sources: List[str]) -> float:
    """Verify what fraction of the answer is grounded in sources."""
    try:
        client = get_openai_client()
        sources_text = "\n\n".join(
            f"[Source {i+1}]: {s}" for i, s in enumerate(sources)
        )
        prompt = GROUNDING_CHECK_PROMPT.format(answer=answer, sources=sources_text)

        response = await client.chat.completions.create(
            model=settings.llm_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.0,
            max_tokens=1000,
        )
        text = response.choices[0].message.content or ""

        # Parse JSON response
        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            data = json.loads(text[start:end])
            return round(min(max(float(data.get("grounded_ratio", 0.0)), 0.0), 1.0), 3)

        return 0.5
    except Exception as e:
        logger.error(f"Source coverage scoring failed: {e}")
        return 0.5


async def score_answer_consistency(
    question: str, context: str, original_answer: str
) -> float:
    """Generate alternative answers and measure agreement."""
    try:
        client = get_openai_client()

        prompt = RAG_QA_PROMPT.format(
            context=context,
            chat_history="No previous conversation.",
            question=question,
        )

        # Generate 2 alternative answers at higher temperature
        tasks = []
        for _ in range(2):
            tasks.append(
                client.chat.completions.create(
                    model=settings.llm_model,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.7,
                    max_tokens=500,
                )
            )
        responses = await asyncio.gather(*tasks)
        alt_answers = [r.choices[0].message.content or "" for r in responses]

        # Compare all 3 answers
        check_prompt = CONSISTENCY_CHECK_PROMPT.format(
            question=question,
            answer_1=original_answer[:500],
            answer_2=alt_answers[0][:500],
            answer_3=alt_answers[1][:500],
        )
        check_response = await client.chat.completions.create(
            model=settings.llm_model,
            messages=[{"role": "user", "content": check_prompt}],
            temperature=0.0,
            max_tokens=200,
        )
        text = check_response.choices[0].message.content or ""

        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            data = json.loads(text[start:end])
            return round(min(max(float(data.get("consistency_score", 0.0)), 0.0), 1.0), 3)

        return 0.5
    except Exception as e:
        logger.error(f"Consistency scoring failed: {e}")
        return 0.5


async def compute_confidence(
    answer: str,
    question: str,
    context: str,
    chunks: List[dict],
) -> ConfidenceBreakdown:
    """Compute full confidence score using all 3 dimensions in parallel."""
    source_texts = [c["text"] for c in chunks]

    retrieval = score_retrieval_relevance(chunks)

    coverage, consistency = await asyncio.gather(
        score_source_coverage(answer, source_texts),
        score_answer_consistency(question, context, answer),
    )

    overall = (0.30 * retrieval) + (0.45 * coverage) + (0.25 * consistency)

    if overall >= 0.80:
        verdict = "high"
    elif overall >= 0.55:
        verdict = "medium"
    elif overall >= 0.30:
        verdict = "low"
    else:
        verdict = "uncertain"

    return ConfidenceBreakdown(
        retrieval_relevance=retrieval,
        source_coverage=coverage,
        answer_consistency=consistency,
        overall=round(overall, 3),
        verdict=verdict,
    )
