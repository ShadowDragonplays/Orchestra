from uuid import UUID

from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select, func

from app.api.deps import require_roles, get_optional_user
from app.db import get_session
from app.models.auth import User, UserRole
from app.models.document import Document, DocumentChunk, DocumentStatus
from app.repositories.document_repository import document_repository
from app.schemas.document import DocumentCategoryResponse, DocumentResponse
from app.services.document_service import document_service

router = APIRouter()


@router.post("/upload", response_model=list[DocumentResponse], status_code=status.HTTP_201_CREATED)
async def upload_documents(
    files: list[UploadFile],
    category: str = Form(default="general"),
    session: AsyncSession = Depends(get_session),
    current_user: User = Depends(require_roles(UserRole.ADMIN, UserRole.SUPPORT, UserRole.CUSTOMER)),
):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded")

    try:
        uploaded_results = await document_service.upload_documents(
            session=session,
            files=files,
            category=category,
            current_user=current_user,
        )
        return [
            DocumentResponse(
                id=item.document.id,
                file_name=item.document.file_name,
                file_type=item.document.file_type,
                category=item.document.category,
                version=item.document.version,
                byte_size=item.document.byte_size,
                status=item.document.status.value,
                chunk_count=item.chunk_count,
                created_at=item.document.created_at,
            )
            for item in uploaded_results
        ]
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))


@router.get("", response_model=list[DocumentResponse])
@router.get("/", response_model=list[DocumentResponse])
async def list_documents(
    category: str | None = None,
    session: AsyncSession = Depends(get_session),
):
    query = select(Document).where(Document.status == DocumentStatus.ACTIVE)
    if category:
        query = query.where(Document.category == category)
    query = query.order_by(Document.created_at.desc())

    result = await session.execute(query)
    documents = result.scalars().all()

    responses = []
    for doc in documents:
        count_res = await session.execute(
            select(func.count(DocumentChunk.id)).where(DocumentChunk.document_id == doc.id)
        )
        chunk_count = count_res.scalar() or 0

        responses.append(
            DocumentResponse(
                id=doc.id,
                file_name=doc.file_name,
                file_type=doc.file_type,
                category=doc.category,
                version=doc.version,
                byte_size=doc.byte_size,
                status=doc.status.value,
                chunk_count=chunk_count,
                created_at=doc.created_at,
            )
        )

    return responses


@router.get("/categories", response_model=list[DocumentCategoryResponse])
async def get_categories(session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(Document.category, func.count(Document.id))
        .where(Document.status == DocumentStatus.ACTIVE)
        .group_by(Document.category)
    )
    rows = result.all()
    if not rows:
        return [
            DocumentCategoryResponse(category="general", document_count=0),
            DocumentCategoryResponse(category="technical", document_count=0),
            DocumentCategoryResponse(category="billing", document_count=0),
        ]
    return [DocumentCategoryResponse(category=row[0], document_count=row[1]) for row in rows]


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: UUID,
    _user: User = Depends(require_roles(UserRole.ADMIN, UserRole.SUPPORT)),
    session: AsyncSession = Depends(get_session),
):
    document = await document_repository.get_document(session, document_id)
    if not document or document.status == DocumentStatus.DELETED:
        raise HTTPException(status_code=404, detail="Document not found")

    await document_service.delete_document(session, document)
    return None
