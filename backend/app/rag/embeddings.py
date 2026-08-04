from typing import Any
from loguru import logger
from app.config import get_settings


class EmbeddingService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._model: Any = None
        self._model_type: str = "none"

    def _init_model(self):
        if self._model is not None:
            return

        # Attempt HuggingFace sentence-transformers first for fast local embeddings
        try:
            from sentence_transformers import SentenceTransformer
            self._model = SentenceTransformer("all-MiniLM-L6-v2")
            self._model_type = "sentence_transformers"
            logger.info("Embedding service initialized with SentenceTransformers (all-MiniLM-L6-v2)")
            return
        except Exception as e:
            logger.debug(f"SentenceTransformers init skipped: {e}")

        # Fallback to Gemini Embeddings if API key present
        if self.settings.google_api_key:
            try:
                from langchain_google_genai import GoogleGenerativeAIEmbeddings
                self._model = GoogleGenerativeAIEmbeddings(
                    model="models/text-embedding-004",
                    google_api_key=self.settings.google_api_key,
                )
                self._model_type = "google_genai"
                logger.info("Embedding service initialized with Google Generative AI Embeddings")
                return
            except Exception as e:
                logger.warning(f"Google GenAI embeddings init failed: {e}")

        logger.warning("No embedding model loaded; fallback feature hashing will be used")
        self._model_type = "fallback"

    def embed_query(self, text: str) -> list[float]:
        self._init_model()

        if self._model_type == "sentence_transformers":
            vec = self._model.encode(text, normalize_embeddings=True)
            return vec.tolist()
        elif self._model_type == "google_genai":
            return self._model.embed_query(text)
        else:
            return self._hash_vector(text)

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        self._init_model()

        if not texts:
            return []

        if self._model_type == "sentence_transformers":
            vecs = self._model.encode(texts, normalize_embeddings=True)
            return vecs.tolist()
        elif self._model_type == "google_genai":
            return self._model.embed_documents(texts)
        else:
            return [self._hash_vector(t) for t in texts]

    def _hash_vector(self, text: str, dim: int = 384) -> list[float]:
        import hashlib
        import math

        words = text.lower().split()
        vec = [0.0] * dim
        for word in words:
            h = int(hashlib.md5(word.encode("utf-8")).hexdigest(), 16)
            idx = h % dim
            val = 1.0 if (h & 1) else -1.0
            vec[idx] += val

        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]


embedding_service = EmbeddingService()
