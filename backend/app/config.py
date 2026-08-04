from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Orchestra Support"
    debug: bool = False
    api_prefix: str = "/api/v1"

    # Database
    database_url: str = "sqlite+aiosqlite:///./orchestra.db"

    # CORS
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000", "http://localhost"]

    # LLM Providers
    default_llm_provider: str = "gemini"  # "gemini" or "ollama"

    # Google GenAI
    google_api_key: str = ""
    google_model: str = "gemini-2.0-flash"

    # Ollama Local LLM
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3.2"

    # Qdrant Vector Database
    qdrant_url: str = "http://localhost:6333"
    qdrant_collection: str = "support_knowledge"
    qdrant_enabled: bool = True

    # RAG Settings
    rag_top_k: int = 4
    embedding_model: str = "all-MiniLM-L6-v2"

    # JWT Authentication
    jwt_secret_key: str = "orchestra-jwt-secret-key-production-change-me"
    jwt_refresh_secret_key: str = "orchestra-jwt-refresh-secret-key-production-change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 1 day
    refresh_token_expire_days: int = 7
    password_reset_token_expire_minutes: int = 30

    # System Prompt
    system_prompt: str = (
        "You are Orchestra Support, an expert AI customer support agent for enterprise solutions. "
        "Answer questions accurately and concisely using the provided context from the knowledge base. "
        "If the information is not present in the context, explicitly state that you don't have enough information "
        "in your knowledge base and offer to transfer the request to a human support agent. "
        "Always provide relevant source citations when available."
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
