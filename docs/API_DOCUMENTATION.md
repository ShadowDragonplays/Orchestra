# Orchestra REST API Documentation

Base URL: `/api/v1`

---

## Authentication Endpoints

### `POST /auth/register`
Registers a new user account.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "full_name": "John Doe",
  "role": "customer"
}
```

**Response (201 Created)**:
```json
{
  "user": {
    "id": "u123",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "customer",
    "is_active": true,
    "is_verified": false,
    "created_at": "2026-08-04T18:00:00Z"
  },
  "tokens": {
    "access_token": "jwt-access-token",
    "refresh_token": "jwt-refresh-token",
    "token_type": "bearer"
  }
}
```

### `POST /auth/login`
Authenticates credentials and returns JWT tokens.

### `POST /auth/refresh`
Refreshes expired access tokens.

---

## Chat & SSE Streaming Endpoints

### `POST /chat/stream`
Server-Sent Events (SSE) token-by-token response generator.

**Request Body**:
```json
{
  "message": "What is your refund policy?",
  "conversation_id": "optional-uuid",
  "session_id": "sess_123"
}
```

**SSE Events Streamed**:
- `data: {"type": "meta", "provider": "gemini", "sources": [...], "confidence_score": 0.92, "suggested_questions": [...]}`
- `data: {"type": "token", "content": "Based on..."}`
- `data: {"type": "done", "message_id": "msg-123"}`

---

## Document Management Endpoints

### `POST /documents/upload`
Uploads files for RAG extraction and vector indexing.

**Multipart Form Data**:
- `files`: File list (PDF, DOCX, TXT, MD, Image)
- `category`: Category string (e.g. `billing`, `technical`)

---

## Analytics & Providers

### `GET /analytics/summary`
Returns executive dashboard KPIs.

### `GET /providers`
Returns availability status of Google Gemini API and Local Ollama.
