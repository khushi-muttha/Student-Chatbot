from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DocumentUploadResponse(BaseModel):
    id: str
    filename: str
    file_type: str
    file_size: int
    status: str


class DocumentListItem(BaseModel):
    id: str
    filename: str
    file_type: str
    file_size: int
    page_count: Optional[int]
    chunk_count: int
    status: str
    error_message: Optional[str]
    created_at: datetime


class DocumentStatusResponse(BaseModel):
    id: str
    status: str
    chunk_count: int
    error_message: Optional[str]
