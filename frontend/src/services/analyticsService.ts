import { api } from './api';
import type {
  AnalyticsSummary,
  ChatMetricItem,
  MostAskedQuestion,
  TokenUsageMetricItem,
} from '../types';

export const analyticsService = {
  async getSummary(): Promise<AnalyticsSummary> {
    const res = await api.get('/analytics/summary');
    return res.data;
  },

  async getChatMetrics(): Promise<ChatMetricItem[]> {
    const res = await api.get('/analytics/chat-metrics');
    return res.data;
  },

  async getTokenUsage(): Promise<TokenUsageMetricItem[]> {
    const res = await api.get('/analytics/token-usage');
    return res.data;
  },

  async getMostAsked(): Promise<MostAskedQuestion[]> {
    const res = await api.get('/analytics/most-asked');
    return res.data;
  },
};
