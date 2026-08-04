# Orchestra System Architecture

## Overview
Orchestra is an enterprise-grade AI Customer Support Platform utilizing Retrieval-Augmented Generation (RAG), Dual LLM Provider Support (Google Gemini API & Local Ollama), Qdrant Vector Database, FastAPI, PostgreSQL, and React 19.

```
                  +-----------------------------------+
                  |           React 19 UI             |
                  | (Chat, Docs, Analytics, Admin)    |
                  +-----------------+-----------------+
                                    |
                                    | HTTP / SSE Stream
                                    v
                  +-----------------+-----------------+
                  |          FastAPI Server           |
                  | (Auth, Chat, Documents, Analytics)|
                  +--------+----------------+---------+
                           |                |
           +---------------+                +---------------+
           |                                                |
           v                                                v
+----------+----------+                          +----------+----------+
|  Qdrant Vector DB   |                          |   PostgreSQL / SQLite   |
| (Dense Embeddings)  |                          | (Users, Docs, Convs) |
+---------------------+                          +---------------------+
           ^                                                ^
           |                                                |
+----------+----------+                          +----------+----------+
| Embedding Service   |                          |     LLM Factory     |
| (MiniLM / Gemini)   |                          | (Gemini / Ollama)   |
+---------------------+                          +---------------------+
```

---

## RAG Ingestion Pipeline

1. **Upload Document**: User uploads PDF, DOCX, TXT, MD, or Image via Drag & Drop.
2. **Text Extraction**: Parsed via `pdfplumber`/`pypdf`, `python-docx`, or Tesseract OCR.
3. **Cleaning & Chunking**: Text sanitization + sliding window `TextChunker` (800 char window, 150 overlap).
4. **Embedding Generation**: Dense 384-dim vector representations via `SentenceTransformers` (`all-MiniLM-L6-v2`) or Google Gemini Embeddings.
5. **Qdrant Vector Storage**: Stored with metadata payload (`document_id`, `title`, `category`, `chunk_index`).
6. **Relational Storage**: Document metadata & Chunk records stored in PostgreSQL.

---

## RAG Query & Chat Execution

1. **Query Input**: User sends customer support question.
2. **Dense Vector Search**: Query embedded & searched against Qdrant collection with Cosine similarity distance.
3. **Context Assembly**: Top-K retrieved chunks assembled into grounded System Context.
4. **LLM Factory Streaming**: `LLMFactory` streams token-by-token response via SSE using chosen provider (Gemini API or Local Ollama).
5. **Citations & Metadata**: Response emitted with source citation badges, confidence score, and suggested follow-up questions.
