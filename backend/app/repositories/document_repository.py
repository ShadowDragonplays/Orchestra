from datetime import datetime
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import func, select

from app.models.document import Document, DocumentChunk, DocumentStatus


class DocumentRepository:
    async def next_version(
        self, session: AsyncSession, file_name: str, category: str
    ) -> int:
        result = await session.execute(
            select(func.max(Document.version)).where(
                Document.file_name == file_name,
                Document.category == category,
            )
        )
        max_version = result.scalar_one_or_none() or 0
        return int(max_version) + 1

    async def create_document(self, session: AsyncSession, document: Document) -> Document:
        session.add(document)
        await session.flush()
        return document

    async def add_chunks(
        self,
        session: AsyncSession,
        document_id: UUID,
        chunks: list[tuple[int, str, str]],
    ) -> list[DocumentChunk]:
        created: list[DocumentChunk] = []
        for chunk_index, content, vector_id in chunks:
            chunk = DocumentChunk(
                document_id=document_id,
                chunk_index=chunk_index,
                content=content,
                vector_id=vector_id,
            )
            session.add(chunk)
            created.append(chunk)
        await session.flush()
        return created

    async def list_documents(
        self,
        session: AsyncSession,
        category: str | None = None,
        include_deleted: bool = False,
    ) -> list[Document]:
        statement = select(Document).order_by(Document.created_at.desc())
        if category:
            statement = statement.where(Document.category == category)
        if not include_deleted:
            statement = statement.where(Document.status == DocumentStatus.ACTIVE)
        result = await session.execute(statement)
        return list(result.scalars().all())

    async def get_document(
        self,
        session: AsyncSession,
        document_id: UUID,
        include_deleted: bool = False,
    ) -> Document | None:
        statement = select(Document).where(Document.id == document_id)
        if not include_deleted:
            statement = statement.where(Document.status == DocumentStatus.ACTIVE)
        result = await session.execute(statement)
        return result.scalar_one_or_none()

    async def get_chunks_for_document(
        self, session: AsyncSession, document_id: UUID
    ) -> list[DocumentChunk]:
        result = await session.execute(
            select(DocumentChunk)
            .where(DocumentChunk.document_id == document_id)
            .order_by(DocumentChunk.chunk_index.asc())
        )
        return list(result.scalars().all())

    async def mark_deleted(self, document: Document) -> None:
        document.status = DocumentStatus.DELETED
        document.updated_at = datetime.utcnow()


document_repository = DocumentRepository()
