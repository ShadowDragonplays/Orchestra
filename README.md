# AI Customer Support Chatbot (Orchestra)

<div align="center">

![Orchestra Banner](https://img.shields.io/badge/Orchestra-Enterprise%20AI%20Customer%20Support-7c3aed?style=for-the-badge&logo=probot&logoColor=white)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-badge)](https://opensource.org/licenses/MIT)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12%2B-blue.svg?style=flat-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688.svg?style=flat-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 19](https://img.shields.io/badge/React-19.0-61DAFB.svg?style=flat-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6.svg?style=flat-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4.0-38B2AC.svg?style=flat-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Qdrant](https://img.shields.io/badge/Qdrant-v1.11-dc2626.svg?style=flat-badge&logo=qdrant&logoColor=white)](https://qdrant.tech/)
[![Google Gemini](https://img.shields.io/badge/Google-Gemini%202.0-4285F4.svg?style=flat-badge&logo=google&logoColor=white)](https://aistudio.google.com/)
[![Ollama](https://img.shields.io/badge/Ollama-Local%20LLM-black.svg?style=flat-badge&logo=ollama&logoColor=white)](https://ollama.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg?style=flat-badge&logo=docker&logoColor=white)](https://www.docker.com/)

**Enterprise-Grade AI Customer Support Platform powered by Retrieval-Augmented Generation (RAG), Dual LLM Provider Support (Google Gemini API & Local Ollama), Qdrant Vector DB, FastAPI, PostgreSQL, and React 19.**

[Explore Docs](#-documentation) • [View Architecture](#-architecture) • [Live API Specs](#-api-documentation) • [Report Issue](https://github.com/ShadowDragonplays/Orchestra/issues)

</div>

---

## 📋 Table of Contents

- [🌟 Project Introduction](#-project-introduction)
- [✨ Feature Highlights](#-feature-highlights)
- [📸 Project Screenshots](#-project-screenshots)
- [🏗️ Architecture](#-architecture)
  - [System Architecture](#system-architecture)
  - [RAG Pipeline](#rag-pipeline)
  - [Authentication Flow](#authentication-flow)
  - [Document Processing Pipeline](#document-processing-pipeline)
  - [Database Relationships](#database-relationships)
- [📁 Project Structure](#-project-structure)
- [💻 Tech Stack](#-tech-stack)
- [🚀 Installation Guide](#-installation-guide)
  - [Prerequisites](#prerequisites)
  - [Local Development Setup](#local-development-setup)
  - [Full Setup with Docker Compose](#full-setup-with-docker-compose)
- [⚙️ Environment Variables](#%EF%B8%8F-environment-variables)
- [📡 API Documentation](#-api-documentation)
- [🗄️ Database Architecture](#%EF%B8%8F-database-architecture)
- [🧠 RAG Pipeline Explained](#-rag-pipeline-explained)
- [🔒 Security & Compliance](#-security--compliance)
- [🚢 Deployment Guide](#-deployment-guide)
- [🛠️ Developer Guide](#%EF%B8%8F-developer-guide)
- [🧪 Testing & Quality Assurance](#-testing--quality-assurance)
- [🤝 Contributing](#-contributing)
- [🗺️ Future Roadmap](#%EF%B8%8F-future-roadmap)
- [❓ Frequently Asked Questions (FAQ)](#-frequently-asked-questions-faq)
- [🔧 Troubleshooting](#-troubleshooting)
- [📜 License](#-license)
- [🙏 Acknowledgements](#-acknowledgements)

---

## 🌟 Project Introduction

### What is Orchestra?
**Orchestra** is a portfolio-quality, production-ready AI Customer Support Chatbot platform. It transforms unstructured corporate knowledge—such as PDFs, DOCX files, Markdown documentation, TXT guides, and Images—into an interactive, 24/7 AI customer support workstation.

### Why it exists & What problems it solves
Traditional customer support teams face high ticket volumes, expensive round-the-clock staffing costs, and slow average response times. Off-the-shelf chatbot tools often suffer from **LLM hallucinations**, making up inaccurate prices, policies, or technical specifications.

Orchestra solves this by enforcing **Strict Retrieval-Augmented Generation (RAG)**:
1. Every answer is grounded directly in uploaded knowledge base documents.
2. Source citations, confidence scores, and suggested follow-up questions are attached to every message.
3. Out-of-domain queries are transparently flagged with human escalation handoff.
4. Organizations can switch seamlessly between cloud AI (**Google Gemini 2.0 API**) and private local LLMs (**Ollama**).

### Who should use it?
- **Enterprise Support Teams**: Looking to automate up to 80% of routine customer inquiries.
- **SaaS Platforms**: Needing an embeddable customer support widget with real-time streaming.
- **AI & Software Engineers**: Seeking a reference architecture for production RAG pipelines, FastAPI backend engineering, and React 19 design systems.

---

## ✨ Feature Highlights

| Category | Feature | Description | Status |
|---|---|---|---|
| **AI / RAG** | Dual LLM Providers | Google Gemini 2.0 API & Local Ollama LLM (`llama3.2`, `mistral`) | ✅ Available |
| **AI / RAG** | Dense Vector Search | Qdrant Vector DB with SentenceTransformers (`all-MiniLM-L6-v2`) | ✅ Available |
| **AI / RAG** | Hallucination Prevention | Source grounding, score thresholding, refusal for missing context | ✅ Available |
| **AI / RAG** | Citations & Metadata | Clickable source badges, confidence scores, suggested follow-ups | ✅ Available |
| **Documents** | Multi-Format Ingestion | PDF, DOCX, TXT, Markdown (`.md`), Images (OCR via Tesseract) | ✅ Available |
| **Documents** | Drag & Drop Manager | Category tags, automatic document versioning, Qdrant deletion | ✅ Available |
| **Chat Workstation** | SSE Token Streaming | ChatGPT-style real-time token-by-token response streaming | ✅ Available |
| **Chat Workstation** | Conversation History | Search, pin, rename, delete, export, and continue conversations | ✅ Available |
| **Chat Workstation** | Feedback & Moderation | Thumbs Up/Down feedback modal, report inaccurate answers | ✅ Available |
| **Auth & Security** | JWT Authentication | Access & Refresh tokens, BCrypt hashing, Password reset flow | ✅ Available |
| **Auth & Security** | RBAC Governance | Role-Based Access Control (`Admin`, `Support`, `Customer`) | ✅ Available |
| **Analytics** | Executive Dashboard | Total users, chat trends, token usage, latency, top queries | ✅ Available |
| **UX & Styling** | Dark / Light Mode | Animated theme toggle with glassmorphism SaaS aesthetics | ✅ Available |
| **Infra & DevOps** | Docker & CI/CD | Docker Compose (Postgres, Qdrant, Redis, Ollama) + GitHub Actions | ✅ Available |

---

## 📸 Project Screenshots

<details>
<summary><b>Click to expand Screenshot Placeholders</b></summary>

### 1. Landing Page & Hero Section
![Landing Page Placeholder](https://raw.githubusercontent.com/ShadowDragonplays/Orchestra/main/screenshots/landing_page.png)
*Modern SaaS landing page showcasing AI support orchestration, features, pricing, and live demo CTA.*

### 2. ChatGPT-Style Support Workstation
![Chat Workstation Placeholder](https://raw.githubusercontent.com/ShadowDragonplays/Orchestra/main/screenshots/chat_workstation.png)
*Real-time token streaming with syntax-highlighted code blocks, expandable source citations, and suggested questions.*

### 3. Knowledge Base & Document Manager
![Document Manager Placeholder](https://raw.githubusercontent.com/ShadowDragonplays/Orchestra/main/screenshots/document_manager.png)
*Drag-and-drop file upload zone supporting PDF, DOCX, Markdown, and TXT with category filtering and version tags.*

### 4. Executive Analytics Dashboard
![Analytics Dashboard Placeholder](https://raw.githubusercontent.com/ShadowDragonplays/Orchestra/main/screenshots/analytics_dashboard.png)
*Real-time metrics for chat volume trends, token consumption, response latency, and customer satisfaction.*

### 5. Admin User & Role Management (RBAC)
![Admin User Management Placeholder](https://raw.githubusercontent.com/ShadowDragonplays/Orchestra/main/screenshots/admin_management.png)
*Admin table to inspect accounts, assign RBAC roles (Admin / Support / Customer), and toggle status.*

</details>

---

## 🏗️ Architecture

### System Architecture

```mermaid
graph TD
    Client[React 19 Frontend + Tailwind CSS] -->|HTTP REST / SSE Stream| API[FastAPI Server]
    API -->|Auth & RBAC| JWT[Security & JWT Manager]
    API -->|Relational Data| DB[(PostgreSQL / SQLite)]
    API -->|RAG Vector Search| Qdrant[(Qdrant Vector DB)]
    API -->|LLM Factory| LLM{LLM Provider}
    LLM -->|Cloud Option| Gemini[Google Gemini 2.0 API]
    LLM -->|Local Option| Ollama[Local Ollama Service]
```

### RAG Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant React as React 19 Frontend
    participant API as FastAPI Backend
    participant Qdrant as Qdrant Vector Store
    participant LLM as LLM Factory (Gemini / Ollama)

    Customer->>React: Submits Query ("How do I set up SSO?")
    React->>API: POST /api/v1/chat/stream
    API->>Qdrant: Dense Vector Search (Query Embedding)
    Qdrant-->>API: Top-K Relevant Document Chunks
    API->>LLM: Prompt Builder (Context + System Prompt + History)
    LLM-->>API: SSE Token Stream
    API-->>React: Streamed Tokens + Citations + Confidence Score
    React-->>Customer: Rendered Markdown Response with Citations
```

### Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant App as React Frontend
    participant Auth as FastAPI Auth Route
    participant DB as PostgreSQL Database

    User->>App: Submits Credentials (Email & Password)
    App->>Auth: POST /api/v1/auth/login
    Auth->>DB: Query User & Verify BCrypt Hash
    DB-->>Auth: User Record & Role (Admin / Support / Customer)
    Auth->>Auth: Generate Access Token (1 Day) & Refresh Token (7 Days)
    Auth-->>App: Return JWT Tokens & User Profile
    App->>App: Store Tokens in LocalStorage / Axios Interceptor Header
```

### Document Processing Pipeline

```mermaid
graph LR
    A[Uploaded File] --> B[Text Extractor]
    B --> C[pdfplumber / docx / OCR]
    C --> D[Text Cleaner]
    D --> E[TextChunker 800 char window]
    E --> F[Embedding Service]
    F --> G[SentenceTransformers / Gemini]
    G --> H[Qdrant Upsert]
    G --> I[PostgreSQL Metadata]
```

### Database Relationships

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : has
    USERS ||--o{ DOCUMENTS : uploads
    USERS ||--o{ CONVERSATIONS : owns
    DOCUMENTS ||--o{ DOCUMENT_CHUNKS : contains
    CONVERSATIONS ||--o{ MESSAGES : contains
    MESSAGES ||--o{ FEEDBACK : receives

    USERS {
        uuid id PK
        string email UK
        string full_name
        string password_hash
        string role
        boolean is_active
    }
    DOCUMENTS {
        uuid id PK
        string file_name
        string category
        int version
        int byte_size
    }
    DOCUMENT_CHUNKS {
        uuid id PK
        uuid document_id FK
        int chunk_index
        string content
        string vector_id
    }
    CONVERSATIONS {
        uuid id PK
        string title
        uuid user_id FK
        string status
        boolean is_pinned
    }
    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        string role
        string content
        string provider
        float confidence_score
    }
    FEEDBACK {
        uuid id PK
        uuid message_id FK
        string rating
        string comment
    }
```

---

## 📁 Project Structure

```text
Orchestra/
├── backend/                        # FastAPI Backend Application
│   ├── app/
│   │   ├── api/                    # REST API Endpoints & Route Definitions
│   │   │   ├── deps.py             # Auth dependencies & RBAC Role Guards
│   │   │   └── routes/
│   │   │       ├── analytics.py    # Executive metrics & top-asked queries
│   │   │       ├── auth.py         # Login, Register, Refresh, Profile routes
│   │   │       ├── chat.py         # SSE Chat stream & conversation CRUD
│   │   │       ├── documents.py    # Multi-format document uploader & delete
│   │   │       ├── providers.py    # LLM Provider status & switching
│   │   │       └── users.py        # Admin user management
│   │   ├── core/
│   │   │   ├── config.py           # Application Settings (Pydantic Settings v2)
│   │   │   ├── database.py         # SQLAlchemy Async Engine
│   │   │   └── security.py         # BCrypt hashing & JWT Encoder/Decoder
│   │   ├── models/                 # SQLModel Database Entities
│   │   │   ├── analytics.py, auth.py, conversation.py, document.py
│   │   ├── rag/                    # RAG Engine Core Modules
│   │   │   ├── cleaner.py          # Sliding window text chunker
│   │   │   ├── embeddings.py       # SentenceTransformers & Gemini Embeddings
│   │   │   ├── extractor.py        # PDF, DOCX, TXT, MD, Image OCR parser
│   │   │   ├── llm_factory.py      # Abstract LLM Factory (Gemini vs Ollama)
│   │   │   └── vector_store.py     # Qdrant client wrapper & payload indexer
│   │   ├── repositories/           # Data access repository layer
│   │   ├── schemas/                # Pydantic v2 Request/Response Schemas
│   │   └── services/               # Business logic domain services
│   ├── tests/                      # Pytest Suite (Auth, Chat, LLM Factory)
│   ├── requirements.txt            # Python dependencies
│   └── run.py                      # Application entry point
├── frontend/                       # React 19 + TypeScript + Vite Application
│   ├── src/
│   │   ├── components/             # Component Library
│   │   │   ├── admin/              # UserManagement table
│   │   │   ├── analytics/          # Metrics cards & trend charts
│   │   │   ├── auth/               # AuthModal (Sign In / Register / Reset)
│   │   │   ├── chat/               # ChatWorkstation, ChatBubble, ChatInput, FeedbackModal
│   │   │   ├── documents/          # DocumentManager drag & drop uploader
│   │   │   ├── layout/             # Navbar, Sidebar
│   │   │   └── theme/              # ThemeToggle
│   │   ├── context/                # AuthContext & ThemeContext
│   │   ├── pages/                  # SettingsPage
│   │   ├── services/               # Axios API client with token refresh interceptor
│   │   ├── types/                  # TypeScript Interface Definitions
│   │   └── App.tsx                 # Root Application Layout
│   └── package.json
├── docker/                         # Production Container Configurations
│   ├── Dockerfile.backend          # Python 3.12 + Tesseract OCR container
│   ├── Dockerfile.frontend         # Multi-stage Node.js build + Nginx
│   └── nginx.conf                  # Production reverse proxy configuration
├── docker-compose.yml              # Complete 6-service orchestration
├── .github/workflows/ci.yml        # CI/CD GitHub Actions Pipeline
└── docs/                           # Technical documentation
```

---

## 💻 Tech Stack

### Frontend
| Component | Technology | Purpose |
|---|---|---|
| Core Framework | **React 19** + **TypeScript** | High-performance reactive UI |
| Build Tool | **Vite** | Lightning-fast HMR and bundling |
| Styling | **Tailwind CSS v4** | Modern utility-first CSS design system |
| HTTP Client | **Axios** | Typed client with automatic 401 token refresh queue |
| UI Primitives | **Lucide React** | Consistent vector icon system |
| Formatting | **React Markdown** + **Prism Syntax Highlighter** | Rich AI response formatting & code blocks |
| Notifications | **Sonner** | Toast notifications |

### Backend
| Component | Technology | Purpose |
|---|---|---|
| Web Framework | **FastAPI** | Asynchronous OpenAPI framework |
| Language | **Python 3.12+** | Type-hinted modern backend runtime |
| ORM | **SQLAlchemy** + **SQLModel** | Async relational mapping |
| Data Validation | **Pydantic v2** | Strict schema validation |
| Authentication | **PyJWT** + **Passlib (BCrypt)** | Secure JWT access & refresh token management |
| Testing | **Pytest** + **Pytest-Asyncio** | Automated API & unit testing |

### AI & Databases
| Component | Technology | Purpose |
|---|---|---|
| Cloud LLM | **Google Gemini 2.0 Flash API** | Ultra-fast cloud generative response model |
| Local LLM | **Ollama** (`llama3.2`, `mistral`) | On-premises local LLM execution |
| Vector Database | **Qdrant Vector DB** | High-density vector search & payload filtering |
| Dense Embeddings | **SentenceTransformers** (`all-MiniLM-L6-v2`) | 384-dimensional dense semantic embeddings |
| Relational DB | **PostgreSQL 16** / **SQLite** | User data, document metadata, chat history |
| Memory Store | **Redis 7** | Caching & session rate limiting |

---

## 🚀 Installation Guide

### Prerequisites
- **Git**: Installed on your system
- **Python**: Version 3.12 or higher
- **Node.js**: Version 20 or higher
- **Docker Desktop**: Installed and running (for Docker setup)

---

### Local Development Setup

#### 1. Clone Repository
```bash
git clone https://github.com/ShadowDragonplays/Orchestra.git
cd Orchestra
```

#### 2. Backend Setup
```bash
cd backend
python -m venv myvenv

# Windows
myvenv\Scripts\activate
# Linux/macOS
source myvenv/bin/activate

pip install -r requirements.txt
python run.py
```
*The FastAPI backend will start at `http://localhost:8000` (API Docs at `/docs`).*

#### 3. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
*The React application will launch at `http://localhost:5173`.*

---

### Full Setup with Docker Compose

To launch the full containerized stack (PostgreSQL, Qdrant, Redis, Ollama, Backend, Frontend):

```bash
docker-compose up -d --build
```

Verify all running services:
```bash
docker-compose ps
```

- **Frontend App**: `http://localhost`
- **FastAPI Backend Docs**: `http://localhost:8000/docs`
- **Qdrant Dashboard**: `http://localhost:6333/dashboard`

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and adjust settings:

| Variable | Description | Default | Required |
|---|---|---|---|
| `APP_NAME` | Name of the platform | `Orchestra Support` | No |
| `DEBUG` | Enable debug logs | `false` | No |
| `DATABASE_URL` | SQLAlchemy Connection String | `sqlite+aiosqlite:///./orchestra.db` | Yes |
| `POSTGRES_USER` | PostgreSQL Username | `orchestra` | For Docker |
| `POSTGRES_PASSWORD` | PostgreSQL Password | `orchestra_prod_password` | For Docker |
| `QDRANT_URL` | Qdrant Vector Database Endpoint | `http://localhost:6333` | Yes |
| `QDRANT_COLLECTION` | Qdrant Collection Name | `support_knowledge` | Yes |
| `DEFAULT_LLM_PROVIDER` | Preferred LLM Provider (`gemini` or `ollama`) | `gemini` | Yes |
| `GOOGLE_API_KEY` | Google Gemini Studio API Key | `""` | For Gemini |
| `GOOGLE_MODEL` | Gemini Model Identifier | `gemini-2.0-flash` | No |
| `OLLAMA_BASE_URL` | Ollama Local Service Endpoint | `http://localhost:11434` | For Ollama |
| `OLLAMA_MODEL` | Ollama Model Name | `llama3.2` | For Ollama |
| `JWT_SECRET_KEY` | Secret Key for Access Tokens | `orchestra-jwt-secret-key` | Yes |
| `JWT_REFRESH_SECRET_KEY` | Secret Key for Refresh Tokens | `orchestra-refresh-secret-key` | Yes |

---

## 📡 API Documentation

### Authentication Routes (`/api/v1/auth`)

#### `POST /api/v1/auth/register`
```json
// Request
{
  "email": "user@company.com",
  "password": "Password123!",
  "full_name": "Jane Doe",
  "role": "customer"
}

// Response (201 Created)
{
  "user": {
    "id": "c61b2b80-60b1-4f10-9cf6-9285703fdf51",
    "email": "user@company.com",
    "full_name": "Jane Doe",
    "role": "customer",
    "is_active": true,
    "is_verified": false,
    "created_at": "2026-08-04T18:00:00Z"
  },
  "tokens": {
    "access_token": "eyJhbGciOiJIUzI1Ni...",
    "refresh_token": "eyJhbGciOiJIUzI1Ni...",
    "token_type": "bearer"
  }
}
```

#### `POST /api/v1/auth/login`
Authenticates credentials and returns JWT Access and Refresh tokens.

#### `POST /api/v1/auth/refresh`
Refreshes an expired access token using a valid refresh token.

---

### Chat & SSE Streaming Routes (`/api/v1`)

#### `POST /api/v1/chat/stream`
Streams token-by-token response via Server-Sent Events (SSE).

**Sample Stream Events Output**:
```text
data: {"type": "meta", "conversation_id": "conv-123", "provider": "gemini", "sources": [{"id": "c1", "title": "Refund Policy.pdf", "category": "billing", "score": 0.89}], "confidence_score": 0.89, "suggested_questions": ["What payment methods are accepted?"]}

data: {"type": "token", "content": "Based "}
data: {"type": "token", "content": "on "}
data: {"type": "token", "content": "our refund policy..."}

data: {"type": "done", "message_id": "msg-999", "escalated": false}
```

---

### Document Routes (`/api/v1/documents`)

#### `POST /api/v1/documents/upload`
Uploads files for RAG extraction and vector indexing.
- **Form Data**: `files` (Multipart file list), `category` (string)

#### `GET /api/v1/documents`
Lists all active indexed documents in the knowledge base.

#### `DELETE /api/v1/documents/{id}`
Deletes a document from PostgreSQL and removes its vector points from Qdrant.

---

## 🗄️ Database Architecture

Orchestra utilizes a **Dual-Database Architecture**:

1. **PostgreSQL / SQLite (Relational Store)**:
   - Manages Users, Password Hashes, Refresh Token Revocation Lists, Documents, Conversations, Messages, Feedback, and Analytics Logs.
   - Ensures strict ACID compliance, transactional data integrity, and relational integrity.

2. **Qdrant Vector Database (Dense Vector Store)**:
   - Stores 384-dimensional dense vector embeddings generated from extracted document chunks.
   - Provides ultra-fast Cosine similarity search and metadata filtering (`category`, `document_id`).

---

## 🧠 RAG Pipeline Explained

Retrieval-Augmented Generation (RAG) combines search retrieval with generative LLMs:

1. **Extraction**: `DocumentExtractor` parses uploaded PDF, DOCX, TXT, MD, or Image files.
2. **Sanitization & Chunking**: `TextChunker` cleans text and splits it into 800-character chunks with 150-character overlaps.
3. **Embeddings**: `EmbeddingService` encodes text chunks into dense vector representations.
4. **Vector Indexing**: Chunks and vectors are saved in Qdrant collections.
5. **Retrieval**: During chat, user questions are embedded and searched against Qdrant (`top_k = 4`).
6. **Prompt Synthesis**: Chunks are injected into the system prompt context.
7. **LLM Generation**: The selected provider (Gemini or Ollama) streams answers with citations.

---

## 🔒 Security & Compliance

- **JWT Tokens**: Signed with HS256 algorithm and short expiration cycles.
- **BCrypt Hashing**: Password hashes are salted and hashed using BCrypt / PBKDF2.
- **SQL Injection Guard**: All database queries executed via parameterized SQLAlchemy ORM.
- **File Validation**: File extension and size limits (10 MB max) enforced on upload.
- **CORS Protection**: Restricted origins configuration via Pydantic settings.

---

## 🚢 Deployment Guide

### Vercel (Frontend Deployment)
1. Import `frontend/` directory into Vercel.
2. Set Environment Variable: `VITE_API_URL=https://your-backend-api.com/api/v1`
3. Deploy!

### Railway / Render (Backend Deployment)
1. Deploy `backend/` as a Web Service.
2. Add PostgreSQL and Qdrant database add-ons.
3. Set environment variables (`DATABASE_URL`, `QDRANT_URL`, `GOOGLE_API_KEY`).

---

## 🛠️ Developer Guide

### Adding a New API Route
1. Create a route file in `backend/app/api/routes/new_route.py`.
2. Define Pydantic request/response schemas in `backend/app/schemas/`.
3. Register the router in `backend/app/main.py`.

### Adding a New UI Page
1. Create page component in `frontend/src/pages/NewPage.tsx`.
2. Add state tab in `frontend/src/App.tsx` and navbar button in `Navbar.tsx`.

---

## 🧪 Testing & Quality Assurance

### Run Backend Pytest Suite
```bash
cd backend
python -m pytest -v
```

### Run Frontend Type Check & Build
```bash
cd frontend
npm run build
```

---

## 🤝 Contributing

We welcome open-source contributions!

1. Fork the Project Repository.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'feat: Add AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 🗺️ Future Roadmap

- [x] RAG Pipeline with Qdrant Vector Store
- [x] Dual LLM Provider Support (Gemini API & Local Ollama)
- [x] SSE Token Streaming & Markdown Code Highlighting
- [x] JWT Authentication & Role-Based Access Control (RBAC)
- [ ] Multi-Agent Workflow Engine (LangGraph orchestration)
- [ ] Speech-to-Text & Voice Assistant Support
- [ ] WhatsApp, Slack, and Discord Support Integrations
- [ ] Live Human Agent Handoff Chat Console

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><b>Can I run Orchestra completely offline without cloud API keys?</b></summary>
Yes! By setting <code>DEFAULT_LLM_PROVIDER=ollama</code> and running local SentenceTransformers embeddings, Orchestra operates 100% offline without any external cloud service dependencies.
</details>

<details>
<summary><b>What file formats are supported for document upload?</b></summary>
Orchestra supports PDF, DOCX, TXT, Markdown (.md), PNG, JPG, and WEBP image files (with OCR text extraction).
</details>

---

## 🔧 Troubleshooting

- **ModuleNotFoundError in pytest**: Ensure `python -m pytest` is executed from the `backend/` directory.
- **Qdrant Connection Refused**: Verify that Qdrant container is running on `http://localhost:6333`.
- **Invalid UTF-8 in requirements.txt**: Ensure requirements.txt is saved with standard UTF-8 encoding.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 🙏 Acknowledgements

- [FastAPI](https://fastapi.tiangolo.com/)
- [React 19](https://react.dev/)
- [Google Gemini API](https://aistudio.google.com/)
- [Ollama](https://ollama.com/)
- [Qdrant Vector Database](https://qdrant.tech/)
- [Tailwind CSS](https://tailwindcss.com/)
- [LangChain](https://www.langchain.com/)
