from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field


class DocumentResponse(BaseModel):
    id: UUID
    file_name: str
    file_type: str
    category: str
    version: int
    byte_size: int
    chunk_count: int
    status: str
    created_at: datetime


class UploadDocumentsResponse(BaseModel):
    documents: list[DocumentResponse]


class DocumentCategoryResponse(BaseModel):
    category: str
    document_count: int


class SearchDocumentChunkResponse(BaseModel):
    document_id: UUID
    file_name: str
    category: str
    content: str
    score: float = Field(ge=0)
