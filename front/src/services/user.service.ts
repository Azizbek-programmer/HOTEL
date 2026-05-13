import api from '../api/axios';

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: string;
  status: string;
  is_verified: boolean;
  created_at: string;
}

export const userService = {
  async getAll(search?: string) {
    const response = await api.get('/users', {
      params: search ? { search } : {}
    });
    return response.data;
  },

  async create(data: Partial<User> & { password: string }) {
    const response = await api.post('/users', data);
    return response.data;
  },

  async remove(id: string) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }
};
