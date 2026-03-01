from pydantic import BaseModel
from typing import Optional, List


class SourcePassage(BaseModel):
    document_id: str
    filename: str
    page_number: Optional[int] = None
    section_header: Optional[str] = None
    text: str
    relevance_score: float


class ConfidenceBreakdown(BaseModel):
    retrieval_relevance: float
    source_coverage: float
    answer_consistency: float
    overall: float
    verdict: str  # "high" | "medium" | "low" | "uncertain"


class ChatRequest(BaseModel):
    session_id: str
    question: str
    document_ids: Optional[List[str]] = None


class ChatResponse(BaseModel):
    message_id: str
    answer: str
    sources: List[SourcePassage]
    confidence: ConfidenceBreakdown
    follow_up_suggestions: List[str] = []
