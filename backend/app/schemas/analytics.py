from datetime import datetime
from pydantic import BaseModel


class AnalyticsSummary(BaseModel):
    total_users: int
    active_users_24h: int
    total_documents: int
    total_conversations: int
    total_messages: int
    average_response_time_ms: float
    feedback_satisfaction_percentage: float
    total_tokens_used: int


class ChatMetricItem(BaseModel):
    date: str
    chat_count: int
    user_count: int


class TokenUsageMetricItem(BaseModel):
    date: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


class MostAskedQuestion(BaseModel):
    question: str
    count: int
    category: str
