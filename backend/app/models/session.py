from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field
from uuid_utils import uuid7


class ChatSession(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid7()), primary_key=True)
    title: Optional[str] = None
    document_ids: str = "[]"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class ChatMessage(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid7()), primary_key=True)
    session_id: str = Field(foreign_key="chatsession.id")
    role: str
    content: str
    sources: Optional[str] = None
    confidence_score: Optional[float] = None
    confidence_breakdown: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
