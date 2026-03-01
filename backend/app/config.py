from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    # LLM provider: "groq" (free), "gemini" (free), or "openai" (paid)
    llm_provider: str = "groq"

    # OpenAI settings (used when llm_provider="openai")
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"

    # Google Gemini settings (used when llm_provider="gemini")
    google_api_key: str = ""
    gemini_model: str = "gemini-2.0-flash"

    # Groq settings (used when llm_provider="groq", free tier)
    groq_api_key: str = ""
    groq_model: str = "llama-3.3-70b-versatile"

    embedding_model: str = "all-MiniLM-L6-v2"

    database_url: str = "sqlite+aiosqlite:///./data/sqlite.db"
    chroma_persist_dir: str = "./data/chroma_db"
    upload_dir: str = "./data/uploads"

    cors_origins: List[str] = ["http://localhost:5173"]

    chunk_size: int = 1000
    chunk_overlap: int = 200
    retrieval_top_k: int = 6
    max_file_size_mb: int = 50

    @property
    def llm_model(self) -> str:
        """Return the correct model name based on provider."""
        if self.llm_provider == "groq":
            return self.groq_model
        if self.llm_provider == "gemini":
            return self.gemini_model
        return self.openai_model

    @property
    def llm_api_key(self) -> str:
        """Return the correct API key based on provider."""
        if self.llm_provider == "groq":
            return self.groq_api_key
        if self.llm_provider == "gemini":
            return self.google_api_key
        return self.openai_api_key


settings = Settings()
