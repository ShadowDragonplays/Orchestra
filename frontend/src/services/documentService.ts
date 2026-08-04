import { api } from './api';
import type { Document } from '../types';

export const documentService = {
  async listDocuments(category?: string): Promise<Document[]> {
    const params = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await api.get(`/documents${params}`);
    return res.data;
  },

  async uploadDocuments(files: File[], category: string = 'general'): Promise<Document[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    formData.append('category', category);

    const res = await api.post('/documents/upload', formData);
    return res.data;
  },

  async deleteDocument(id: string): Promise<void> {
    await api.delete(`/documents/${id}`);
  },

  async getCategories(): Promise<Array<{ category: string; document_count: number }>> {
    const res = await api.get('/documents/categories');
    return res.data;
  },
};
