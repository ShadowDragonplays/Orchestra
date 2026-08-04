from datetime import datetime
from enum import Enum
from uuid import UUID
from pydantic import BaseModel, Field


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class Citation(BaseModel):
    id: str
    title: str
    category: str
    score: float


class ChatMessage(BaseModel):
    id: UUID | None = None
    role: MessageRole
    content: str
    provider: str = "gemini"
    sources: list[Citation] | list[dict] | None = None
    confidence_score: float | None = None
    suggested_questions: list[str] | None = None
    created_at: datetime | None = None


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    session_id: str | None = None
    conversation_id: UUID | None = None
    provider: str | None = Field(default=None, description="LLM provider: 'gemini' or 'ollama'")
    customer_name: str | None = Field(default=None, max_length=100)
    customer_email: str | None = Field(default=None, max_length=254)


class ChatResponse(BaseModel):
    conversation_id: UUID
    message: ChatMessage
    escalated: bool = False


class ConversationUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    is_pinned: bool | None = None


class ConversationSummary(BaseModel):
    id: UUID
    title: str
    session_id: str
    status: str
    is_pinned: bool = False
    created_at: datetime
    updated_at: datetime
    message_count: int
    last_message: str | None = None


class ConversationDetail(BaseModel):
    id: UUID
    title: str
    session_id: str
    status: str
    is_pinned: bool = False
    summary: str | None = None
    customer_name: str | None
    customer_email: str | None
    created_at: datetime
    updated_at: datetime
    messages: list[ChatMessage]


class FeedbackRequest(BaseModel):
    message_id: UUID
    rating: str = Field(..., description="'thumbs_up' or 'thumbs_down'")
    comment: str | None = Field(default=None, max_length=1000)
    report_incorrect: bool = False


class FeedbackResponse(BaseModel):
    id: UUID
    message_id: UUID
    rating: str
    comment: str | None
    created_at: datetime


class HealthResponse(BaseModel):
    status: str
    version: str
    ai_enabled: bool
    rag_enabled: bool
    default_provider: str
