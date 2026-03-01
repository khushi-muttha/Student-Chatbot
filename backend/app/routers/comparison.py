from fastapi import APIRouter, HTTPException

from app.schemas.comparison import ComparisonRequest, ComparisonResponse
from app.services.comparison import compare_documents

router = APIRouter(prefix="/api/v1/comparison", tags=["comparison"])


@router.post("", response_model=ComparisonResponse)
async def compare(request: ComparisonRequest):
    """Compare answers from multiple documents for the same question."""
    if len(request.document_ids) < 2:
        raise HTTPException(
            status_code=400, detail="At least 2 documents required for comparison"
        )
    if len(request.document_ids) > 4:
        raise HTTPException(
            status_code=400, detail="Maximum 4 documents for comparison"
        )

    return await compare_documents(request.question, request.document_ids)
