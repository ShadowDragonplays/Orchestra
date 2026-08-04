import json
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import func, select, or_

from app.api.deps import get_current_user, get_optional_user
from app.config import get_settings
from app.db import get_session
from app.models.auth import User
from app.models.conversation import Conversation, Feedback, FeedbackRating, Message
from app.schemas.chat import (
    ChatMessage,
    ChatRequest,
    ConversationDetail,
    ConversationSummary,
    ConversationUpdate,
    FeedbackRequest,
    FeedbackResponse,
    HealthResponse,
    MessageRole,
)
from app.services.chat_service import chat_service
from app.services.knowledge_service import knowledge_service

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    settings = get_settings()
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        ai_enabled=bool(settings.google_api_key),
        rag_enabled=knowledge_service.is_rag_enabled,
        default_provider=settings.default_llm_provider,
    )


@router.post("/stream")
@router.post("/chat/stream")
async def send_message_stream(
    request: ChatRequest,
    session: AsyncSession = Depends(get_session),
    current_user: User | None = Depends(get_optional_user),
):
    return StreamingResponse(
        chat_service.chat_stream(session, request, current_user),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
async def get_conversation(
    conversation_id: UUID,
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    msg_result = await session.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at)
    )
    messages = msg_result.scalars().all()

    formatted_messages = []
    for m in messages:
        sources = None
        if m.sources:
            try:
                sources = json.loads(m.sources)
            except Exception:
                sources = None

        suggested = None
        if m.suggested_questions:
            try:
                suggested = json.loads(m.suggested_questions)
            except Exception:
                suggested = None

        formatted_messages.append(
            ChatMessage(
                id=m.id,
                role=MessageRole(m.role.value),
                content=m.content,
                provider=m.provider or "gemini",
                sources=sources,
                confidence_score=m.confidence_score,
                suggested_questions=suggested,
                created_at=m.created_at,
            )
        )

    return ConversationDetail(
        id=conversation.id,
        title=conversation.title,
        session_id=conversation.session_id,
        status=conversation.status.value,
        is_pinned=conversation.is_pinned,
        summary=conversation.summary,
        customer_name=conversation.customer_name,
        customer_email=conversation.customer_email,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        messages=formatted_messages,
    )


@router.get("/conversations", response_model=list[ConversationSummary])
async def list_conversations(
    session_id: str | None = None,
    search: str | None = Query(default=None),
    session: AsyncSession = Depends(get_session),
    current_user: User | None = Depends(get_optional_user),
):
    query = select(Conversation)

    if current_user:
        if session_id:
            query = query.where(or_(Conversation.user_id == current_user.id, Conversation.session_id == session_id))
        else:
            query = query.where(Conversation.user_id == current_user.id)
    elif session_id:
        query = query.where(Conversation.session_id == session_id)
    else:
        query = query.where(Conversation.session_id == "anonymous")

    if search:
        query = query.where(Conversation.title.ilike(f"%{search}%"))

    query = query.order_by(Conversation.is_pinned.desc(), Conversation.updated_at.desc()).limit(50)

    result = await session.execute(query)
    conversations = result.scalars().all()

    summaries = []
    for conv in conversations:
        count_result = await session.execute(
            select(func.count()).select_from(Message).where(Message.conversation_id == conv.id)
        )
        count = count_result.scalar() or 0

        last_msg_result = await session.execute(
            select(Message)
            .where(Message.conversation_id == conv.id)
            .order_by(Message.created_at.desc())
            .limit(1)
        )
        last_msg = last_msg_result.scalar_one_or_none()

        summaries.append(
            ConversationSummary(
                id=conv.id,
                title=conv.title,
                session_id=conv.session_id,
                status=conv.status.value,
                is_pinned=conv.is_pinned,
                created_at=conv.created_at,
                updated_at=conv.updated_at,
                message_count=count,
                last_message=last_msg.content[:100] if last_msg else None,
            )
        )

    return summaries


@router.put("/conversations/{conversation_id}", response_model=ConversationSummary)
async def update_conversation(
    conversation_id: UUID,
    update_data: ConversationUpdate,
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if update_data.title is not None:
        conv.title = update_data.title
    if update_data.is_pinned is not None:
        conv.is_pinned = update_data.is_pinned

    await session.commit()
    await session.refresh(conv)

    count_result = await session.execute(
        select(func.count()).select_from(Message).where(Message.conversation_id == conv.id)
    )
    count = count_result.scalar() or 0

    return ConversationSummary(
        id=conv.id,
        title=conv.title,
        session_id=conv.session_id,
        status=conv.status.value,
        is_pinned=conv.is_pinned,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        message_count=count,
        last_message=None,
    )


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_conversation(
    conversation_id: UUID,
    session: AsyncSession = Depends(get_session),
):
    result = await session.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    await session.delete(conv)
    await session.commit()
    return None


@router.post("/feedback", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
async def submit_feedback(
    request: FeedbackRequest,
    session: AsyncSession = Depends(get_session),
    current_user: User | None = Depends(get_optional_user),
):
    msg_result = await session.execute(
        select(Message).where(Message.id == request.message_id)
    )
    message = msg_result.scalar_one_or_none()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    rating_enum = FeedbackRating.THUMBS_UP if request.rating == "thumbs_up" else FeedbackRating.THUMBS_DOWN

    feedback = Feedback(
        message_id=request.message_id,
        user_id=current_user.id if current_user else None,
        rating=rating_enum,
        comment=request.comment,
        report_incorrect=request.report_incorrect,
    )
    session.add(feedback)
    await session.commit()
    await session.refresh(feedback)

    return FeedbackResponse(
        id=feedback.id,
        message_id=feedback.message_id,
        rating=feedback.rating.value,
        comment=feedback.comment,
        created_at=feedback.created_at,
    )
