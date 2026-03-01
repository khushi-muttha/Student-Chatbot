from typing import List, Optional, Dict, Any
from uuid_utils import uuid7

from app.db.chroma import get_collection
from app.services.embedding import embed_texts, embed_query


async def add_chunks(
    chunks: List[dict],
    document_id: str,
    filename: str,
    file_type: str,
) -> List[str]:
    """Embed and store chunks in ChromaDB. Returns list of chroma_ids."""
    collection = get_collection()

    texts = [c["text"] for c in chunks]
    embeddings = await embed_texts(texts)

    ids = []
    batch_ids = []
    batch_embeddings = []
    batch_documents = []
    batch_metadatas = []

    for i, chunk in enumerate(chunks):
        chroma_id = str(uuid7())
        ids.append(chroma_id)
        batch_ids.append(chroma_id)
        batch_embeddings.append(embeddings[i])
        batch_documents.append(chunk["text"])
        batch_metadatas.append({
            "document_id": document_id,
            "filename": filename,
            "file_type": file_type,
            "chunk_index": i,
            "page_number": chunk.get("page_number") or -1,
            "section_header": chunk.get("section_header") or "",
            "token_count": chunk.get("token_count", 0),
        })

    collection.add(
        ids=batch_ids,
        embeddings=batch_embeddings,
        documents=batch_documents,
        metadatas=batch_metadatas,
    )

    return ids


async def query_chunks(
    question: str,
    top_k: int = 6,
    document_ids: Optional[List[str]] = None,
) -> List[Dict[str, Any]]:
    """Query ChromaDB for relevant chunks. Returns list of results with scores."""
    collection = get_collection()
    query_embedding = await embed_query(question)

    where_filter = None
    if document_ids:
        if len(document_ids) == 1:
            where_filter = {"document_id": document_ids[0]}
        else:
            where_filter = {"document_id": {"$in": document_ids}}

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where=where_filter,
        include=["documents", "metadatas", "distances"],
    )

    chunks = []
    if results and results["ids"] and results["ids"][0]:
        for i in range(len(results["ids"][0])):
            distance = results["distances"][0][i]
            similarity = 1 - distance  # cosine distance to similarity

            chunks.append({
                "chroma_id": results["ids"][0][i],
                "text": results["documents"][0][i],
                "metadata": results["metadatas"][0][i],
                "relevance_score": similarity,
            })

    return chunks


def delete_document_chunks(document_id: str):
    """Remove all chunks for a document from ChromaDB."""
    collection = get_collection()
    results = collection.get(where={"document_id": document_id})
    if results["ids"]:
        collection.delete(ids=results["ids"])
