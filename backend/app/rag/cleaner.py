import re


class TextChunker:
    def __init__(self, chunk_size: int = 800, chunk_overlap: int = 150) -> None:
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def clean_text(self, text: str) -> str:
        if not text:
            return ""
        # Normalize whitespace and strip zero-width spaces
        cleaned = re.sub(r"[\r\n\t]+", "\n", text)
        cleaned = re.sub(r" +", " ", cleaned)
        return cleaned.strip()

    def chunk_text(self, text: str) -> list[str]:
        cleaned = self.clean_text(text)
        if not cleaned:
            return []

        if len(cleaned) <= self.chunk_size:
            return [cleaned]

        separators = ["\n\n", "\n", ". ", "? ", "! ", "; ", " ", ""]
        chunks: list[str] = []
        
        start = 0
        text_length = len(cleaned)

        while start < text_length:
            end = start + self.chunk_size
            if end >= text_length:
                chunks.append(cleaned[start:])
                break

            # Find best separator split point
            best_split = -1
            chunk_candidate = cleaned[start:end]

            for sep in separators:
                if sep == "":
                    best_split = end
                    break
                pos = chunk_candidate.rfind(sep)
                if pos != -1 and pos > (self.chunk_size // 3):
                    best_split = start + pos + len(sep)
                    break

            if best_split == -1:
                best_split = end

            chunks.append(cleaned[start:best_split].strip())
            start = max(start + 1, best_split - self.chunk_overlap)

        return [c for c in chunks if c.strip()]
