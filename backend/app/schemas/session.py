from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class SessionCreate(BaseModel):
    title: Optional[str] = None
    document_ids: List[str] = []


class SessionResponse(BaseModel):
    id: str
    title: Optional[str]
    document_ids: List[str]
    created_at: datetime
    updated_at: datetime


class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    sources: Optional[str] = None
    confidence_score: Optional[float] = None
    created_at: datetime


class SessionHistoryResponse(BaseModel):
    session: SessionResponse
    messages: List[MessageResponse]
