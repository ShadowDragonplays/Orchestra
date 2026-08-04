from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger

from app.api.routes import analytics, auth, chat, documents, providers, users
from app.config import get_settings
from app.db import init_db
from app.services.knowledge_service import knowledge_service


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    logger.info(f"Starting {settings.app_name}")
    await knowledge_service.initialize()
    await init_db()
    yield
    logger.info("Shutting down")


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        description="Enterprise AI-powered Customer Support Platform with RAG knowledge base & Dual LLMs (Gemini & Ollama)",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth.router, prefix=settings.api_prefix + "/auth", tags=["auth"])
    app.include_router(chat.router, prefix=settings.api_prefix, tags=["chat"])
    app.include_router(documents.router, prefix=settings.api_prefix + "/documents", tags=["documents"])
    app.include_router(analytics.router, prefix=settings.api_prefix + "/analytics", tags=["analytics"])
    app.include_router(providers.router, prefix=settings.api_prefix + "/providers", tags=["providers"])
    app.include_router(users.router, prefix=settings.api_prefix + "/users", tags=["users"])

    return app


app = create_app()
