# Orchestra Deployment Guide

## Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local frontend dev)
- Python 3.12+ (for local backend dev)

---

## Production Deployment with Docker Compose

1. Clone the repository and navigate to the project directory:
   ```bash
   cd Orchestra
   ```

2. Configure environment variables in `.env`:
   ```env
   APP_NAME="Orchestra Support"
   DATABASE_URL=postgresql+asyncpg://orchestra:orchestra_prod_password@postgres:5432/orchestra
   GOOGLE_API_KEY=your_gemini_api_key_here
   QDRANT_URL=http://qdrant:6333
   OLLAMA_BASE_URL=http://ollama:11434
   DEFAULT_LLM_PROVIDER=gemini
   ```

3. Launch all containers:
   ```bash
   docker-compose up -d --build
   ```

4. Access the application:
   - Frontend Application: `http://localhost`
   - FastAPI REST API Docs: `http://localhost:8000/docs`
   - Qdrant Vector Dashboard: `http://localhost:6333/dashboard`
