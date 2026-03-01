import os
import asyncio
from typing import List
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, BackgroundTasks
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_session, async_session
from app.models.document import Document, DocumentChunk
from app.schemas.document import DocumentUploadResponse, DocumentListItem, DocumentStatusResponse
from app.utils.file_handlers import validate_file, save_upload, delete_file
from app.services.document_processor import process_document
from app.services.vector_store import delete_document_chunks
from app.config import settings

router = APIRouter(prefix="/api/v1/documents", tags=["documents"])


async def _process_in_background(doc_id: str):
    """Run document processing in a new session."""
    async with async_session() as session:
        await process_document(doc_id, session)


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    session: AsyncSession = Depends(get_session),
):
    """Upload a document for processing."""
    # Validate file type
    try:
        ext = validate_file(file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Check file size
    content = await file.read()
    file_size = len(content)
    await file.seek(0)

    if file_size > settings.max_file_size_mb * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size is {settings.max_file_size_mb}MB",
        )

    # Create document record
    doc = Document(
        filename=file.filename or "unknown",
        file_type=ext.lstrip("."),
        file_size=file_size,
        file_path="",
        status="uploading",
    )
    session.add(doc)
    await session.commit()
    await session.refresh(doc)

    # Save file to disk
    file_path = await save_upload(file, doc.id)
    doc.file_path = file_path
    doc.status = "queued"
    session.add(doc)
    await session.commit()

    # Process in background
    background_tasks.add_task(_process_in_background, doc.id)

    return DocumentUploadResponse(
        id=doc.id,
        filename=doc.filename,
        file_type=doc.file_type,
        file_size=doc.file_size,
        status=doc.status,
    )


@router.get("", response_model=List[DocumentListItem])
async def list_documents(session: AsyncSession = Depends(get_session)):
    """List all uploaded documents."""
    result = await session.execute(
        select(Document).order_by(Document.created_at.desc())
    )
    documents = result.scalars().all()
    return [
        DocumentListItem(
            id=doc.id,
            filename=doc.filename,
            file_type=doc.file_type,
            file_size=doc.file_size,
            page_count=doc.page_count,
            chunk_count=doc.chunk_count,
            status=doc.status,
            error_message=doc.error_message,
            created_at=doc.created_at,
        )
        for doc in documents
    ]


@router.get("/{doc_id}", response_model=DocumentListItem)
async def get_document(doc_id: str, session: AsyncSession = Depends(get_session)):
    """Get a single document's details."""
    result = await session.execute(select(Document).where(Document.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return DocumentListItem(
        id=doc.id,
        filename=doc.filename,
        file_type=doc.file_type,
        file_size=doc.file_size,
        page_count=doc.page_count,
        chunk_count=doc.chunk_count,
        status=doc.status,
        error_message=doc.error_message,
        created_at=doc.created_at,
    )


@router.get("/{doc_id}/status", response_model=DocumentStatusResponse)
async def get_document_status(doc_id: str, session: AsyncSession = Depends(get_session)):
    """Get document processing status (for polling)."""
    result = await session.execute(select(Document).where(Document.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return DocumentStatusResponse(
        id=doc.id,
        status=doc.status,
        chunk_count=doc.chunk_count,
        error_message=doc.error_message,
    )


@router.delete("/{doc_id}")
async def delete_document(doc_id: str, session: AsyncSession = Depends(get_session)):
    """Delete a document and all its data."""
    result = await session.execute(select(Document).where(Document.id == doc_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Delete chunks from SQLite
    result = await session.execute(
        select(DocumentChunk).where(DocumentChunk.document_id == doc_id)
    )
    chunks = result.scalars().all()
    for chunk in chunks:
        await session.delete(chunk)

    # Delete from ChromaDB
    delete_document_chunks(doc_id)

    # Delete file from disk
    delete_file(doc.file_path)

    # Delete document record
    await session.delete(doc)
    await session.commit()

    return {"message": "Document deleted successfully"}
