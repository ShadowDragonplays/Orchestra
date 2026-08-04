import json
import re
from collections.abc import AsyncGenerator
from uuid import UUID

from loguru import logger
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.config import get_settings
from app.models.auth import User
from app.models.conversation import Conversation, ConversationStatus, Message, MessageRole, utcnow
from app.rag.llm_factory import LLMFactory
from app.schemas.chat import ChatMessage, ChatRequest, ChatResponse
from app.services.knowledge_service import KnowledgeChunk, knowledge_service

ESCALATION_PATTERNS = re.compile(
    r"\b(speak to (a )?(human|agent|person|representative)|talk to (a )?(human|agent|person)|"
    r"human support|real person|escalate|manager|supervisor)\b",
    re.IGNORECASE,
)


class ChatService:
    def __init__(self) -> None:
        self.settings = get_settings()

    def _should_escalate(self, message: str) -> bool:
        return bool(ESCALATION_PATTERNS.search(message))

    def _build_context(self, chunks: list[KnowledgeChunk]) -> str:
        if not chunks:
            return "No relevant knowledge base articles found."
        parts = []
        for i, chunk in enumerate(chunks, 1):
            parts.append(f"[{i}] Title: {chunk.title} (Category: {chunk.category})\nContent: {chunk.content}")
        return "\n\n".join(parts)

    def _extract_suggested_questions(self, query: str, chunks: list[KnowledgeChunk]) -> list[str]:
        suggestions = [
            "Can you explain this in more detail?",
            "How do I set up or configure this feature?",
            "Can I speak with a human support specialist?",
        ]
        if chunks:
            first_cat = chunks[0].category
            if "billing" in first_cat.lower() or "price" in query.lower():
                suggestions = [
                    "What payment methods do you accept?",
                    "How can I upgrade or downgrade my plan?",
                    "What is your refund policy?",
                ]
            elif "tech" in first_cat.lower() or "api" in query.lower():
                suggestions = [
                    "Where can I find API documentation?",
                    "How do I generate an API key?",
                    "What are the rate limits for the API?",
                ]
        return suggestions

    async def get_or_create_conversation(
        self, session: AsyncSession, request: ChatRequest, current_user: User | None = None
    ) -> Conversation:
        if request.conversation_id:
            result = await session.execute(
                select(Conversation).where(Conversation.id == request.conversation_id)
            )
            conversation = result.scalar_one_or_none()
            if conversation:
                if current_user and not conversation.user_id:
                    conversation.user_id = current_user.id
                return conversation

        session_id = request.session_id or "anonymous"
        title = request.message[:40] + ("..." if len(request.message) > 40 else "") if request.message else "New Support Conversation"
        
        conversation = Conversation(
            title=title,
            session_id=session_id,
            user_id=current_user.id if current_user else None,
            customer_name=request.customer_name or (current_user.full_name if current_user else None),
            customer_email=request.customer_email or (current_user.email if current_user else None),
        )
        session.add(conversation)
        await session.flush()
        return conversation

    async def get_history(self, session: AsyncSession, conversation_id: UUID) -> list[Message]:
        result = await session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at)
            .limit(self.settings.max_history_messages)
        )
        return list(result.scalars().all())

    async def save_message(
        self,
        session: AsyncSession,
        conversation_id: UUID,
        role: MessageRole,
        content: str,
        provider: str = "gemini",
        sources: list[dict] | None = None,
        confidence_score: float | None = None,
        suggested_questions: list[str] | None = None,
    ) -> Message:
        msg = Message(
            conversation_id=conversation_id,
            role=role,
            content=content,
            provider=provider,
            sources=json.dumps(sources) if sources else None,
            confidence_score=confidence_score,
            suggested_questions=json.dumps(suggested_questions) if suggested_questions else None,
        )
        session.add(msg)
        await session.flush()
        return msg

    async def chat_stream(
        self,
        session: AsyncSession,
        request: ChatRequest,
        current_user: User | None = None,
        provider_override: str | None = None,
    ) -> AsyncGenerator[str, None]:
        conversation = await self.get_or_create_conversation(session, request, current_user)
        escalate = self._should_escalate(request.message)

        # Save user message
        await self.save_message(session, conversation.id, MessageRole.USER, request.message)
        await session.commit()

        # Perform RAG retrieval
        chunks = await knowledge_service.search(request.message, session=session)
        citations = [
            {"id": c.id, "title": c.title, "category": c.category, "score": round(c.score, 2)}
            for c in chunks
        ]
        context = self._build_context(chunks)
        suggested_questions = self._extract_suggested_questions(request.message, chunks)
        confidence_score = round(max([c.score for c in chunks], default=0.75), 2) if chunks else 0.50

        provider_name = provider_override or request.provider or self.settings.default_llm_provider
        provider = LLMFactory.get_provider(provider_name)

        # Stream meta info first
        yield f"data: {json.dumps({'type': 'meta', 'conversation_id': str(conversation.id), 'provider': provider_name, 'sources': citations, 'confidence_score': confidence_score, 'suggested_questions': suggested_questions})}\n\n"

        full_content = ""
        prompt = (
            f"Knowledge Base Context:\n{context}\n\n"
            f"User Question: {request.message}\n\n"
            "Provide a helpful, direct, and professional answer strictly based on the context when possible. "
            "If the context does not contain the answer, politely inform the user and offer human support."
        )

        try:
            async for token in provider.stream(prompt, system_prompt=self.settings.system_prompt):
                full_content += token
                yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"
        except Exception as exc:
            logger.error(f"Stream error with provider {provider_name}: {exc}")
            fallback_msg = "\n[I'm sorry, I encountered an issue processing your request. Please try again or ask for a human agent.]"
            full_content += fallback_msg
            yield f"data: {json.dumps({'type': 'token', 'content': fallback_msg})}\n\n"

        if escalate:
            conversation.status = ConversationStatus.ESCALATED
        
        conversation.updated_at = utcnow()

        # Save assistant message
        assistant_msg = await self.save_message(
            session=session,
            conversation_id=conversation.id,
            role=MessageRole.ASSISTANT,
            content=full_content,
            provider=provider_name,
            sources=citations,
            confidence_score=confidence_score,
            suggested_questions=suggested_questions,
        )
        await session.commit()

        yield f"data: {json.dumps({'type': 'done', 'message_id': str(assistant_msg.id), 'escalated': escalate})}\n\n"


chat_service = ChatService()
