from datetime import datetime, timezone
from uuid import UUID, uuid4
from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class AnalyticsEvent(SQLModel, table=True):
    __tablename__ = "analytics_events"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    event_type: str = Field(index=True, max_length=100)  # e.g., "chat_message", "document_upload", "feedback_submitted"
    user_id: UUID | None = Field(default=None, foreign_key="users.id", index=True)
    metadata_json: str | None = Field(default=None)
    created_at: datetime = Field(default_factory=utcnow, index=True)


class TokenUsageLog(SQLModel, table=True):
    __tablename__ = "token_usage_logs"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    conversation_id: UUID | None = Field(default=None, foreign_key="conversations.id", index=True)
    user_id: UUID | None = Field(default=None, foreign_key="users.id", index=True)
    provider: str = Field(default="gemini", max_length=50)  # "gemini" or "ollama"
    prompt_tokens: int = Field(default=0)
    completion_tokens: int = Field(default=0)
    total_tokens: int = Field(default=0)
    response_time_ms: float = Field(default=0.0)
    created_at: datetime = Field(default_factory=utcnow, index=True)
