import logging
from datetime import datetime
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.document import Document, DocumentChunk
from app.utils.text_extractors import extract_text
from app.services.chunking import chunk_pages
from app.services.vector_store import add_chunks

logger = logging.getLogger(__name__)


async def process_document(doc_id: str, session: AsyncSession):
    """Full document processing pipeline: extract -> chunk -> embed -> store."""
    result = await session.execute(select(Document).where(Document.id == doc_id))
    doc = result.scalar_one_or_none()

    if not doc:
        logger.error(f"Document {doc_id} not found")
        return

    try:
        doc.status = "processing"
        doc.updated_at = datetime.utcnow()
        session.add(doc)
        await session.commit()

        # Step 1: Extract text
        pages, page_count = extract_text(doc.file_path)
        if page_count:
            doc.page_count = page_count

        if not pages:
            doc.status = "error"
            doc.error_message = "No text content found in file"
            session.add(doc)
            await session.commit()
            return

        # Step 2: Chunk text
        chunks = chunk_pages(pages)

        if not chunks:
            doc.status = "error"
            doc.error_message = "Failed to create text chunks"
            session.add(doc)
            await session.commit()
            return

        # Step 3: Embed and store in ChromaDB
        chroma_ids = await add_chunks(
            chunks=chunks,
            document_id=doc.id,
            filename=doc.filename,
            file_type=doc.file_type,
        )

        # Step 4: Save chunk metadata to SQLite
        for i, chunk in enumerate(chunks):
            db_chunk = DocumentChunk(
                document_id=doc.id,
                chunk_index=i,
                text=chunk["text"],
                page_number=chunk.get("page_number"),
                section_header=chunk.get("section_header"),
                start_char=chunk.get("start_char", 0),
                end_char=chunk.get("end_char", 0),
                token_count=chunk.get("token_count", 0),
                chroma_id=chroma_ids[i],
            )
            session.add(db_chunk)

        doc.chunk_count = len(chunks)
        doc.status = "ready"
        doc.updated_at = datetime.utcnow()
        session.add(doc)
        await session.commit()

        logger.info(f"Document {doc_id} processed: {len(chunks)} chunks created")

    except Exception as e:
        logger.error(f"Error processing document {doc_id}: {e}")
        doc.status = "error"
        doc.error_message = str(e)[:500]
        session.add(doc)
        await session.commit()
