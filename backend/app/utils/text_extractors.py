import os
from typing import List, Tuple, Optional
from pypdf import PdfReader
from docx import Document as DocxDocument
from pptx import Presentation


def extract_pdf(file_path: str) -> Tuple[List[dict], int]:
    """Extract text from PDF with page numbers. Returns (pages, page_count)."""
    reader = PdfReader(file_path)
    pages = []
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        if text.strip():
            pages.append({"text": text, "page_number": i + 1})
    return pages, len(reader.pages)


def extract_docx(file_path: str) -> Tuple[List[dict], Optional[int]]:
    """Extract text from DOCX with section headers."""
    doc = DocxDocument(file_path)
    pages = []
    current_section = None
    current_text = []

    for para in doc.paragraphs:
        if para.style.name.startswith("Heading"):
            if current_text:
                pages.append({
                    "text": "\n".join(current_text),
                    "section_header": current_section,
                    "page_number": None,
                })
                current_text = []
            current_section = para.text
        if para.text.strip():
            current_text.append(para.text)

    if current_text:
        pages.append({
            "text": "\n".join(current_text),
            "section_header": current_section,
            "page_number": None,
        })

    return pages, None


def extract_pptx(file_path: str) -> Tuple[List[dict], int]:
    """Extract text from PPTX with slide numbers."""
    prs = Presentation(file_path)
    pages = []

    for i, slide in enumerate(prs.slides):
        texts = []
        for shape in slide.shapes:
            if shape.has_text_frame:
                for paragraph in shape.text_frame.paragraphs:
                    text = paragraph.text.strip()
                    if text:
                        texts.append(text)
        if texts:
            pages.append({"text": "\n".join(texts), "page_number": i + 1})

    return pages, len(prs.slides)


def extract_txt(file_path: str) -> Tuple[List[dict], Optional[int]]:
    """Extract text from plain text file."""
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        text = f.read()
    return [{"text": text, "page_number": None}], None


def extract_text(file_path: str) -> Tuple[List[dict], Optional[int]]:
    """Route to the correct extractor based on file extension."""
    ext = os.path.splitext(file_path)[1].lower()
    extractors = {
        ".pdf": extract_pdf,
        ".docx": extract_docx,
        ".pptx": extract_pptx,
        ".txt": extract_txt,
    }
    extractor = extractors.get(ext)
    if not extractor:
        raise ValueError(f"Unsupported file type: {ext}")
    return extractor(file_path)
