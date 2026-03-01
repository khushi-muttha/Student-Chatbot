from pydantic import BaseModel
from typing import Optional, List


class MindMapNode(BaseModel):
    id: str
    label: str
    type: str  # "root" | "topic" | "subtopic" | "detail"
    page_reference: Optional[int] = None
    description: Optional[str] = None


class MindMapEdge(BaseModel):
    id: str
    source: str
    target: str
    label: Optional[str] = None


class MindMapRequest(BaseModel):
    document_id: str
    max_depth: int = 3
    max_topics: int = 8


class MindMapQueryRequest(BaseModel):
    question: str
    document_ids: List[str]


class MindMapData(BaseModel):
    nodes: List[MindMapNode]
    edges: List[MindMapEdge]
    document_id: str
    document_title: str
