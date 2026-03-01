from pydantic import BaseModel
from typing import Optional, List
from app.schemas.chat import SourcePassage, ConfidenceBreakdown


class ComparisonRequest(BaseModel):
    question: str
    document_ids: List[str]


class DocumentAnswer(BaseModel):
    document_id: str
    filename: str
    answer: str
    sources: List[SourcePassage]
    confidence: ConfidenceBreakdown
    key_points: List[str]


class ComparisonResponse(BaseModel):
    question: str
    answers: List[DocumentAnswer]
    synthesis: str
    similarities: List[str]
    differences: List[str]
    recommendation: Optional[str] = None
