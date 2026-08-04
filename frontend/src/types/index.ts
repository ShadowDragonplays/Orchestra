export type UserRole = 'admin' | 'support' | 'customer';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type?: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export type LLMProvider = 'gemini' | 'ollama';

export interface ProviderStatus {
  available: boolean;
  model: string;
  base_url?: string;
  installed_models?: string[];
}

export interface ProvidersStatusResponse {
  gemini: ProviderStatus;
  ollama: ProviderStatus;
  default_provider: LLMProvider;
}

export interface Citation {
  id: string;
  title: string;
  category: string;
  score: number;
}

export interface Message {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  provider?: LLMProvider;
  sources?: Citation[];
  confidence_score?: number;
  suggested_questions?: string[];
  created_at?: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  session_id: string;
  status: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message?: string;
}

export interface ConversationDetail extends ConversationSummary {
  summary?: string;
  customer_name?: string;
  customer_email?: string;
  messages: Message[];
}

export interface Document {
  id: string;
  file_name: string;
  file_type: string;
  category: string;
  version: number;
  byte_size: number;
  chunk_count: number;
  status: string;
  created_at: string;
}

export interface AnalyticsSummary {
  total_users: number;
  active_users_24h: number;
  total_documents: number;
  total_conversations: number;
  total_messages: number;
  average_response_time_ms: number;
  feedback_satisfaction_percentage: number;
  total_tokens_used: number;
}

export interface ChatMetricItem {
  date: string;
  chat_count: number;
  user_count: number;
}

export interface TokenUsageMetricItem {
  date: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface MostAskedQuestion {
  question: string;
  count: number;
  category: string;
}
