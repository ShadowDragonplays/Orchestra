from pathlib import Path
from loguru import logger


class DocumentExtractor:
    @staticmethod
    def extract_text(file_path: Path, file_type: str) -> str:
        ext = file_type.lower().strip(".")
        if ext in ["pdf"]:
            return DocumentExtractor._extract_pdf(file_path)
        elif ext in ["docx", "doc"]:
            return DocumentExtractor._extract_docx(file_path)
        elif ext in ["txt", "md", "markdown", "csv"]:
            return DocumentExtractor._extract_plain_text(file_path)
        elif ext in ["png", "jpg", "jpeg", "webp"]:
            return DocumentExtractor._extract_image(file_path)
        else:
            # Fallback text reading
            return DocumentExtractor._extract_plain_text(file_path)

    @staticmethod
    def _extract_pdf(file_path: Path) -> str:
        text = ""
        # Try pdfplumber first
        try:
            import pdfplumber
            with pdfplumber.open(file_path) as pdf:
                pages = [page.extract_text() or "" for page in pdf.pages]
                text = "\n\n".join(pages)
                if text.strip():
                    return text
        except Exception as e:
            logger.debug(f"pdfplumber extraction failed, trying pypdf: {e}")

        # Fallback pypdf
        try:
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            pages = [page.extract_text() or "" for page in reader.pages]
            text = "\n\n".join(pages)
        except Exception as e:
            logger.error(f"Error parsing PDF with pypdf: {e}")

        return text

    @staticmethod
    def _extract_docx(file_path: Path) -> str:
        try:
            import docx
            doc = docx.Document(file_path)
            full_text = [p.text for p in doc.paragraphs if p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                    if row_text:
                        full_text.append(row_text)
            return "\n".join(full_text)
        except Exception as e:
            logger.error(f"Error parsing DOCX {file_path}: {e}")
            return ""

    @staticmethod
    def _extract_plain_text(file_path: Path) -> str:
        try:
            return file_path.read_text(encoding="utf-8", errors="ignore")
        except Exception as e:
            logger.error(f"Error reading plain text {file_path}: {e}")
            return ""

    @staticmethod
    def _extract_image(file_path: Path) -> str:
        try:
            import pytesseract
            from PIL import Image
            img = Image.open(file_path)
            text = pytesseract.image_to_string(img)
            return text.strip()
        except Exception as e:
            logger.warning(f"OCR extraction failed for image {file_path}: {e}")
            return f"[Image File: {file_path.name}]"
