from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_session
from app.schemas.mindmap import MindMapRequest, MindMapQueryRequest, MindMapData
from app.services.mindmap_generator import generate_document_mindmap, generate_query_mindmap

router = APIRouter(prefix="/api/v1/mindmap", tags=["mindmap"])


@router.post("/generate", response_model=MindMapData)
async def generate_mindmap(
    request: MindMapRequest,
    session: AsyncSession = Depends(get_session),
):
    """Generate a mind map for an entire document."""
    try:
        return await generate_document_mindmap(
            document_id=request.document_id,
            session=session,
            max_depth=request.max_depth,
            max_topics=request.max_topics,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/query", response_model=MindMapData)
async def query_mindmap(request: MindMapQueryRequest):
    """Generate a mind map from a question-focused retrieval."""
    if not request.document_ids:
        raise HTTPException(
            status_code=400, detail="At least one document ID is required"
        )
    return await generate_query_mindmap(request.question, request.document_ids)
