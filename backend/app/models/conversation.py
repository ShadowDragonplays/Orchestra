from datetime import datetime, timezone
from enum import Enum
from uuid import UUID, uuid4
from sqlmodel import Field, Relationship, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ConversationStatus(str, Enum):
    ACTIVE = "active"
    ESCALATED = "escalated"
    CLOSED = "closed"


class FeedbackRating(str, Enum):
    THUMBS_UP = "thumbs_up"
    THUMBS_DOWN = "thumbs_down"


class Conversation(SQLModel, table=True):
    __tablename__ = "conversations"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    title: str = Field(default="New Support Conversation", max_length=200)
    session_id: str = Field(index=True)
    user_id: UUID | None = Field(default=None, foreign_key="users.id", index=True)
    customer_name: str | None = Field(default=None)
    customer_email: str | None = Field(default=None)
    status: ConversationStatus = Field(default=ConversationStatus.ACTIVE, index=True)
    is_pinned: bool = Field(default=False, index=True)
    summary: str | None = Field(default=None)
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)

    messages: list["Message"] = Relationship(back_populates="conversation", sa_relationship_kwargs={"cascade": "all, delete-orphan"})


class Message(SQLModel, table=True):
    __tablename__ = "messages"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    conversation_id: UUID = Field(foreign_key="conversations.id", index=True)
    role: MessageRole
    content: str
    provider: str = Field(default="gemini", max_length=50)  # "gemini" or "ollama"
    sources: str | None = Field(default=None)  # JSON string of citation objects
    confidence_score: float | None = Field(default=None)
    suggested_questions: str | None = Field(default=None)  # JSON string array
    created_at: datetime = Field(default_factory=utcnow)

    conversation: Conversation | None = Relationship(back_populates="messages")
    feedbacks: list["Feedback"] = Relationship(back_populates="message", sa_relationship_kwargs={"cascade": "all, delete-orphan"})


class Feedback(SQLModel, table=True):
    __tablename__ = "feedback"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    message_id: UUID = Field(foreign_key="messages.id", index=True)
    user_id: UUID | None = Field(default=None, foreign_key="users.id", index=True)
    rating: FeedbackRating = Field(index=True)
    comment: str | None = Field(default=None)
    report_incorrect: bool = Field(default=False)
    created_at: datetime = Field(default_factory=utcnow)

    message: Message | None = Relationship(back_populates="feedbacks")
