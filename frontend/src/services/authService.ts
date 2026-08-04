import { api } from './api';
import type { AuthResponse, User } from '../types';

export const authService = {
  async register(data: { email: string; password: string; full_name: string; role?: string }): Promise<AuthResponse> {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const res = await api.post('/auth/login', data);
    return res.data;
  },

  async logout(refreshToken: string): Promise<void> {
    await api.post('/auth/logout', { refresh_token: refreshToken });
  },

  async getProfile(): Promise<User> {
    const res = await api.get('/auth/profile');
    return res.data;
  },

  async updateProfile(data: { full_name: string }): Promise<User> {
    const res = await api.put('/auth/profile', data);
    return res.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(token: string, new_password: string): Promise<{ message: string }> {
    const res = await api.post('/auth/reset-password', { token, new_password });
    return res.data;
  },

  async listUsers(): Promise<User[]> {
    const res = await api.get('/users');
    return res.data;
  },

  async updateUserRole(userId: string, role: string): Promise<User> {
    const res = await api.put(`/users/${userId}/role`, { role });
    return res.data;
  },
};
