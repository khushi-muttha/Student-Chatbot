import os
from fastapi import UploadFile
from app.config import settings

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".pptx", ".txt"}


def validate_file(file: UploadFile) -> str:
    """Validate file type and return the extension."""
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file type: {ext}. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    return ext


async def save_upload(file: UploadFile, doc_id: str) -> str:
    """Save uploaded file to disk and return the file path."""
    ext = os.path.splitext(file.filename or "")[1].lower()
    filename = f"{doc_id}{ext}"
    file_path = os.path.join(settings.upload_dir, filename)

    os.makedirs(os.path.dirname(file_path), exist_ok=True)

    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    return file_path


def delete_file(file_path: str):
    """Delete a file from disk if it exists."""
    if os.path.exists(file_path):
        os.remove(file_path)
