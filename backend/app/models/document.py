from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field
from uuid_utils import uuid7


class Document(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid7()), primary_key=True)
    filename: str
    file_type: str
    file_size: int
    file_path: str
    page_count: Optional[int] = None
    chunk_count: int = 0
    status: str = "uploading"
    error_message: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class DocumentChunk(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid7()), primary_key=True)
    document_id: str = Field(foreign_key="document.id")
    chunk_index: int
    text: str
    page_number: Optional[int] = None
    section_header: Optional[str] = None
    start_char: int = 0
    end_char: int = 0
    token_count: int = 0
    chroma_id: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
