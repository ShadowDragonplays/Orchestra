from datetime import datetime, timezone
from enum import Enum
from uuid import UUID, uuid4

from sqlmodel import Field, Relationship, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class DocumentStatus(str, Enum):
    ACTIVE = "active"
    DELETED = "deleted"


class Document(SQLModel, table=True):
    __tablename__ = "documents"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    file_name: str = Field(max_length=255, index=True)
    file_type: str = Field(max_length=32, index=True)
    category: str = Field(default="general", max_length=100, index=True)
    version: int = Field(default=1, index=True)
    byte_size: int
    status: DocumentStatus = Field(default=DocumentStatus.ACTIVE, index=True)
    created_by: UUID | None = Field(default=None, foreign_key="users.id")
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)

    chunks: list["DocumentChunk"] = Relationship(back_populates="document")


class DocumentChunk(SQLModel, table=True):
    __tablename__ = "document_chunks"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    document_id: UUID = Field(foreign_key="documents.id", index=True)
    chunk_index: int = Field(index=True)
    content: str
    vector_id: str = Field(index=True, sa_column_kwargs={"unique": True}, max_length=64)
    created_at: datetime = Field(default_factory=utcnow)

    document: Document | None = Relationship(back_populates="chunks")
