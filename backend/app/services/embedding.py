import asyncio
from typing import List
from sentence_transformers import SentenceTransformer

from app.config import settings

_model = None


def get_model() -> SentenceTransformer:
    """Load the sentence-transformers model (cached after first call)."""
    global _model
    if _model is None:
        _model = SentenceTransformer(settings.embedding_model)
    return _model


async def embed_texts(texts: List[str]) -> List[List[float]]:
    """Embed a list of texts using local sentence-transformers model."""
    model = get_model()
    embeddings = await asyncio.to_thread(model.encode, texts, normalize_embeddings=True)
    return embeddings.tolist()


async def embed_query(text: str) -> List[float]:
    """Embed a single query text."""
    model = get_model()
    embedding = await asyncio.to_thread(model.encode, text, normalize_embeddings=True)
    return embedding.tolist()
