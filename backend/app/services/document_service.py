from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile
from loguru import logger
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.auth import User
from app.models.document import Document, DocumentStatus
from app.repositories.document_repository import document_repository
from app.services.knowledge_service import knowledge_service

SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md", ".markdown", ".png", ".jpg", ".jpeg", ".webp"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024


@dataclass
class UploadedDocument:
    document: Document
    chunk_count: int


class DocumentService:
    def _extract_pdf_text(self, content: bytes) -> str:
        from pypdf import PdfReader

        reader = PdfReader(BytesIO(content))
        parts = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(parts).strip()

    def _extract_docx_text(self, content: bytes) -> str:
        from docx import Document as DocxDocument

        doc = DocxDocument(BytesIO(content))
        return "\n".join(paragraph.text for paragraph in doc.paragraphs).strip()

    def _extract_plain_text(self, content: bytes) -> str:
        return content.decode("utf-8", errors="ignore").strip()

    def _extract_image_text(self, content: bytes) -> str:
        from PIL import Image
        import pytesseract

        image = Image.open(BytesIO(content))
        return pytesseract.image_to_string(image).strip()

    def _extract_text(self, file_name: str, content: bytes) -> tuple[str, str]:
        extension = Path(file_name).suffix.lower()
        if extension not in SUPPORTED_EXTENSIONS:
            raise ValueError(
                f"Unsupported file type: {extension}. Supported types: {', '.join(sorted(SUPPORTED_EXTENSIONS))}"
            )

        if extension == ".pdf":
            text = self._extract_pdf_text(content)
        elif extension == ".docx":
            text = self._extract_docx_text(content)
        elif extension in {".txt", ".md", ".markdown"}:
            text = self._extract_plain_text(content)
        else:
            try:
                text = self._extract_image_text(content)
            except Exception as exc:
                raise ValueError(
                    "OCR extraction failed. Ensure Tesseract OCR is installed and available in PATH."
                ) from exc

        if not text:
            raise ValueError("Document has no extractable text content")

        return extension.lstrip("."), text

    def _chunk_text(
        self,
        text: str,
        chunk_size: int = 900,
        overlap: int = 150,
    ) -> list[str]:
        normalized = " ".join(text.split())
        chunks: list[str] = []
        start = 0
        while start < len(normalized):
            end = min(len(normalized), start + chunk_size)
            chunks.append(normalized[start:end])
            if end == len(normalized):
                break
            start = max(0, end - overlap)
        return chunks

    async def upload_documents(
        self,
        session: AsyncSession,
        files: list[UploadFile],
        category: str,
        current_user: User,
    ) -> list[UploadedDocument]:
        uploaded: list[UploadedDocument] = []

        for file in files:
            content = await file.read()
            if len(content) > MAX_FILE_SIZE_BYTES:
                raise ValueError(f"File '{file.filename}' exceeds maximum size of 10 MB")

            file_name = file.filename or "unnamed"
            file_type, text = self._extract_text(file_name, content)
            chunks = self._chunk_text(text)
            if not chunks:
                raise ValueError(f"No chunks produced for file '{file_name}'")

            version = await document_repository.next_version(session, file_name, category)
            document = Document(
                file_name=file_name,
                file_type=file_type,
                category=category,
                version=version,
                byte_size=len(content),
                status=DocumentStatus.ACTIVE,
                created_by=current_user.id,
            )
            await document_repository.create_document(session, document)

            chunk_rows = [
                (idx, chunk, uuid4().hex)
                for idx, chunk in enumerate(chunks)
            ]
            await document_repository.add_chunks(session, document.id, chunk_rows)

            await knowledge_service.index_document_chunks(
                document_id=str(document.id),
                file_name=document.file_name,
                category=document.category,
                chunks=[(vector_id, chunk) for _, chunk, vector_id in chunk_rows],
            )

            uploaded.append(UploadedDocument(document=document, chunk_count=len(chunk_rows)))
            logger.info(f"Indexed document '{file_name}' with {len(chunk_rows)} chunks")

        await session.commit()
        return uploaded

    async def delete_document(self, session: AsyncSession, document: Document) -> None:
        await document_repository.mark_deleted(document)
        await knowledge_service.delete_document_vectors(str(document.id))
        await session.commit()


document_service = DocumentService()
