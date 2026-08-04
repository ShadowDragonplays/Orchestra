import { api } from './api';
import type { ProvidersStatusResponse } from '../types';

export const providerService = {
  async getProvidersStatus(): Promise<ProvidersStatusResponse> {
    const res = await api.get('/providers');
    return res.data;
  },

  async switchProvider(provider: 'gemini' | 'ollama'): Promise<{ message: string; status: ProvidersStatusResponse }> {
    const res = await api.post('/providers/switch', { provider });
    return res.data;
  },
};
