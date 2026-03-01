from typing import List, Optional
from langchain_text_splitters import RecursiveCharacterTextSplitter
import tiktoken

from app.config import settings


def count_tokens(text: str) -> int:
    """Count tokens using tiktoken with cl100k_base encoding."""
    enc = tiktoken.get_encoding("cl100k_base")
    return len(enc.encode(text))


def chunk_pages(
    pages: List[dict],
    chunk_size: int = None,
    chunk_overlap: int = None,
) -> List[dict]:
    """
    Split extracted pages into overlapping chunks.
    Each page dict has: text, page_number (optional), section_header (optional).
    Returns list of chunk dicts with metadata.
    """
    chunk_size = chunk_size or settings.chunk_size
    chunk_overlap = chunk_overlap or settings.chunk_overlap

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=count_tokens,
        separators=["\n\n", "\n", ". ", " ", ""],
    )

    chunks = []
    char_offset = 0

    for page in pages:
        text = page["text"]
        page_number = page.get("page_number")
        section_header = page.get("section_header")

        splits = splitter.split_text(text)

        for split_text in splits:
            start_char = char_offset + text.find(split_text)
            end_char = start_char + len(split_text)

            chunks.append({
                "text": split_text,
                "page_number": page_number,
                "section_header": section_header,
                "start_char": start_char,
                "end_char": end_char,
                "token_count": count_tokens(split_text),
            })

        char_offset += len(text)

    return chunks
