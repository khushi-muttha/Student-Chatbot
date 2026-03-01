import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db.database import init_db
from app.routers import documents, chat, ws, sessions, comparison, mindmap


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create directories and init DB
    os.makedirs(settings.upload_dir, exist_ok=True)
    os.makedirs(settings.chroma_persist_dir, exist_ok=True)
    await init_db()
    yield
    # Shutdown: cleanup if needed


app = FastAPI(
    title="Student RAG Chatbot API",
    description="AI-powered chatbot that answers student questions from uploaded documents using RAG",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(ws.router)
app.include_router(sessions.router)
app.include_router(comparison.router)
app.include_router(mindmap.router)


@app.get("/api/v1/health")
async def health_check():
    return {"status": "healthy", "service": "Student RAG Chatbot"}
