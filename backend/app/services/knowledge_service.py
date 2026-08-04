import json
from dataclasses import dataclass
from pathlib import Path

from loguru import logger
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, FieldCondition, Filter, MatchValue, PointStruct, VectorParams
from rapidfuzz import fuzz
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.config import get_settings
from app.models.document import Document, DocumentChunk, DocumentStatus

FAQ_PATH = Path(__file__).parent.parent / "data" / "faq.json"


@dataclass
class KnowledgeChunk:
    id: str
    title: str
    category: str
    content: str
    score: float = 0.0


class KnowledgeService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._faq_data: list[dict] = []
        self._qdrant: QdrantClient | None = None
        self._embeddings = None
        self._initialized = False

    @property
    def is_rag_enabled(self) -> bool:
        return self._initialized and bool(self.settings.google_api_key)

    def _load_faq(self) -> list[dict]:
        with open(FAQ_PATH, encoding="utf-8") as f:
            return json.load(f)

    def _init_embeddings(self):
        from langchain_google_genai import GoogleGenerativeAIEmbeddings

        return GoogleGenerativeAIEmbeddings(
            model=self.settings.embedding_model,
            google_api_key=self.settings.google_api_key,
        )

    def _init_qdrant(self) -> QdrantClient | None:
        if not self.settings.qdrant_enabled:
            return None
        try:
            client = QdrantClient(url=self.settings.qdrant_url, timeout=5)
            client.get_collections()
            return client
        except Exception as e:
            logger.warning(f"Qdrant unavailable, using in-memory search: {e}")
            return None

    async def initialize(self) -> None:
        self._faq_data = self._load_faq()

        if not self.settings.google_api_key:
            logger.info("No GOOGLE_API_KEY set — RAG will use keyword fallback")
            self._initialized = True
            return

        try:
            self._embeddings = self._init_embeddings()
            self._qdrant = self._init_qdrant()

            if self._qdrant:
                await self._seed_qdrant()

            self._initialized = True
            logger.info("Knowledge service initialized with RAG")
        except Exception as e:
            logger.warning(f"RAG init failed, falling back to keyword search: {e}")
            self._initialized = True

    async def _seed_qdrant(self) -> None:
        assert self._qdrant is not None
        assert self._embeddings is not None

        collection = self.settings.qdrant_collection
        collections = [c.name for c in self._qdrant.get_collections().collections]

        if collection not in collections:
            sample_embedding = self._embeddings.embed_query("test")
            self._qdrant.create_collection(
                collection_name=collection,
                vectors_config=VectorParams(size=len(sample_embedding), distance=Distance.COSINE),
            )

        existing = self._qdrant.count(collection_name=collection).count
        if existing >= len(self._faq_data):
            return

        texts = [f"{item['title']}. {item['content']}" for item in self._faq_data]
        embeddings = self._embeddings.embed_documents(texts)

        points = [
            PointStruct(
                id=i,
                vector=embedding,
                payload={
                    "id": item["id"],
                    "title": item["title"],
                    "category": item["category"],
                    "content": item["content"],
                },
            )
            for i, (item, embedding) in enumerate(zip(self._faq_data, embeddings))
        ]

        self._qdrant.upsert(collection_name=collection, points=points)
        logger.info(f"Seeded {len(points)} knowledge chunks into Qdrant")

    def _faq_keyword_search(self, query: str, top_k: int) -> list[KnowledgeChunk]:
        scored = []
        for item in self._faq_data:
            text = f"{item['title']} {item['content']} {item['category']}"
            score = fuzz.partial_ratio(query.lower(), text.lower())
            if score > 40:
                scored.append(
                    KnowledgeChunk(
                        id=item["id"],
                        title=item["title"],
                        category=item["category"],
                        content=item["content"],
                        score=score / 100,
                    )
                )

        scored.sort(key=lambda x: x.score, reverse=True)
        return scored[:top_k]

    async def _document_keyword_search(
        self,
        session: AsyncSession | None,
        query: str,
        top_k: int,
    ) -> list[KnowledgeChunk]:
        if session is None:
            return []

        result = await session.execute(
            select(DocumentChunk, Document)
            .join(Document, DocumentChunk.document_id == Document.id)
            .where(Document.status == DocumentStatus.ACTIVE)
        )
        rows = result.all()

        scored: list[KnowledgeChunk] = []
        for chunk, document in rows:
            score = fuzz.partial_ratio(query.lower(), chunk.content.lower())
            if score > 40:
                scored.append(
                    KnowledgeChunk(
                        id=str(chunk.id),
                        title=f"{document.file_name} (v{document.version})",
                        category=document.category,
                        content=chunk.content,
                        score=score / 100,
                    )
                )

        scored.sort(key=lambda x: x.score, reverse=True)
        return scored[:top_k]

    async def index_document_chunks(
        self,
        document_id: str,
        file_name: str,
        category: str,
        chunks: list[tuple[str, str]],
    ) -> None:
        if not chunks:
            return
        if not self._qdrant or not self._embeddings:
            return
        try:
            texts = [chunk for _, chunk in chunks]
            embeddings = self._embeddings.embed_documents(texts)
            points = [
                PointStruct(
                    id=vector_id,
                    vector=embedding,
                    payload={
                        "id": vector_id,
                        "document_id": document_id,
                        "title": file_name,
                        "category": category,
                        "content": chunk_content,
                        "source": "document",
                    },
                )
                for (vector_id, chunk_content), embedding in zip(chunks, embeddings)
            ]
            self._qdrant.upsert(collection_name=self.settings.qdrant_collection, points=points)
        except Exception as exc:
            logger.warning(f"Failed to index document chunks in Qdrant: {exc}")

    async def delete_document_vectors(self, document_id: str) -> None:
        if not self._qdrant:
            return
        try:
            self._qdrant.delete(
                collection_name=self.settings.qdrant_collection,
                points_selector=Filter(
                    must=[
                        FieldCondition(
                            key="document_id",
                            match=MatchValue(value=document_id),
                        )
                    ]
                ),
            )
        except Exception as exc:
            logger.warning(f"Failed to delete document vectors for {document_id}: {exc}")

    async def search(
        self,
        query: str,
        top_k: int | None = None,
        session: AsyncSession | None = None,
    ) -> list[KnowledgeChunk]:
        k = top_k or self.settings.rag_top_k

        if self._qdrant and self._embeddings:
            try:
                query_vector = self._embeddings.embed_query(query)
                results = self._qdrant.search(
                    collection_name=self.settings.qdrant_collection,
                    query_vector=query_vector,
                    limit=k,
                )
                return [
                    KnowledgeChunk(
                        id=r.payload["id"],
                        title=r.payload["title"],
                        category=r.payload["category"],
                        content=r.payload["content"],
                        score=r.score,
                    )
                    for r in results
                    if r.payload
                ]
            except Exception as e:
                logger.warning(f"Qdrant search failed: {e}")

        doc_results = await self._document_keyword_search(session, query, k)
        faq_results = self._faq_keyword_search(query, k)
        merged = sorted(doc_results + faq_results, key=lambda x: x.score, reverse=True)
        return merged[:k]


knowledge_service = KnowledgeService()
