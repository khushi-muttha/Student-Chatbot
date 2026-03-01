import json
import logging
from typing import List, Optional
from uuid_utils import uuid7
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.services.rag_chain import get_openai_client
from app.services.vector_store import query_chunks
from app.config import settings
from app.models.document import Document, DocumentChunk
from app.schemas.mindmap import MindMapData, MindMapNode, MindMapEdge
from app.prompts.mindmap import MINDMAP_DOCUMENT_PROMPT, MINDMAP_QUERY_PROMPT

logger = logging.getLogger(__name__)


def hierarchy_to_nodes_edges(data: dict, doc_id: str, doc_title: str) -> MindMapData:
    """Convert hierarchical JSON from LLM into flat nodes + edges."""
    nodes = []
    edges = []

    root_id = str(uuid7())
    root = data.get("root", {})
    nodes.append(MindMapNode(
        id=root_id,
        label=root.get("label", doc_title),
        type="root",
        description=root.get("description"),
    ))

    for topic in data.get("topics", []):
        topic_id = str(uuid7())
        nodes.append(MindMapNode(
            id=topic_id,
            label=topic.get("label", ""),
            type="topic",
            page_reference=topic.get("page"),
            description=topic.get("description"),
        ))
        edges.append(MindMapEdge(
            id=str(uuid7()),
            source=root_id,
            target=topic_id,
        ))

        for subtopic in topic.get("subtopics", []):
            sub_id = str(uuid7())
            nodes.append(MindMapNode(
                id=sub_id,
                label=subtopic.get("label", ""),
                type="subtopic",
                page_reference=subtopic.get("page"),
                description=subtopic.get("description"),
            ))
            edges.append(MindMapEdge(
                id=str(uuid7()),
                source=topic_id,
                target=sub_id,
            ))

            for detail in subtopic.get("details", []):
                detail_id = str(uuid7())
                nodes.append(MindMapNode(
                    id=detail_id,
                    label=detail.get("label", ""),
                    type="detail",
                    page_reference=detail.get("page"),
                ))
                edges.append(MindMapEdge(
                    id=str(uuid7()),
                    source=sub_id,
                    target=detail_id,
                ))

    return MindMapData(
        nodes=nodes,
        edges=edges,
        document_id=doc_id,
        document_title=doc_title,
    )


async def generate_document_mindmap(
    document_id: str,
    session: AsyncSession,
    max_depth: int = 3,
    max_topics: int = 8,
) -> MindMapData:
    """Generate a mind map for an entire document."""
    # Get document
    result = await session.execute(select(Document).where(Document.id == document_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise ValueError(f"Document {document_id} not found")

    # Get all chunks
    result = await session.execute(
        select(DocumentChunk)
        .where(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index)
    )
    chunks = result.scalars().all()

    # Combine chunk texts (truncate if too long)
    doc_text = "\n\n".join(c.text for c in chunks)
    if len(doc_text) > 15000:
        doc_text = doc_text[:15000] + "\n\n[Document truncated for analysis...]"

    # Generate mind map via LLM
    client = get_openai_client()
    prompt = MINDMAP_DOCUMENT_PROMPT.format(
        max_topics=max_topics,
        document_text=doc_text,
    )

    response = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=2000,
    )
    text = response.choices[0].message.content or "{}"

    start = text.find("{")
    end = text.rfind("}") + 1
    if start >= 0 and end > start:
        data = json.loads(text[start:end])
    else:
        data = {"root": {"label": doc.filename}, "topics": []}

    return hierarchy_to_nodes_edges(data, doc.id, doc.filename)


async def generate_query_mindmap(
    question: str, document_ids: List[str]
) -> MindMapData:
    """Generate a mind map from a question-focused retrieval."""
    chunks = await query_chunks(question, top_k=10, document_ids=document_ids)

    context = "\n\n".join(
        f"[Source: {c['metadata']['filename']}, Page {c['metadata'].get('page_number', 'N/A')}]\n{c['text']}"
        for c in chunks
    )

    client = get_openai_client()
    prompt = MINDMAP_QUERY_PROMPT.format(question=question, context=context)

    response = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=2000,
    )
    text = response.choices[0].message.content or "{}"

    start = text.find("{")
    end = text.rfind("}") + 1
    if start >= 0 and end > start:
        data = json.loads(text[start:end])
    else:
        data = {"root": {"label": question}, "topics": []}

    doc_id = document_ids[0] if document_ids else "query"
    return hierarchy_to_nodes_edges(data, doc_id, question)
