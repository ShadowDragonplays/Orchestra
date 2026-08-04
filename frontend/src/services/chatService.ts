import { api } from './api';
import type { ConversationDetail, ConversationSummary } from '../types';

export const chatService = {
  async getConversations(sessionId?: string, search?: string): Promise<ConversationSummary[]> {
    const params = new URLSearchParams();
    if (sessionId) params.append('session_id', sessionId);
    if (search) params.append('search', search);

    const res = await api.get(`/conversations?${params.toString()}`);
    return res.data;
  },

  async getConversation(id: string): Promise<ConversationDetail> {
    const res = await api.get(`/conversations/${id}`);
    return res.data;
  },

  async updateConversation(id: string, data: { title?: string; is_pinned?: boolean }): Promise<ConversationSummary> {
    const res = await api.put(`/conversations/${id}`, data);
    return res.data;
  },

  async deleteConversation(id: string): Promise<void> {
    await api.delete(`/conversations/${id}`);
  },

  async submitFeedback(data: {
    message_id: string;
    rating: 'thumbs_up' | 'thumbs_down';
    comment?: string;
    report_incorrect?: boolean;
  }): Promise<any> {
    const res = await api.post('/feedback', data);
    return res.data;
  },
};
