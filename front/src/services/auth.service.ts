import api from '../api/axios';
import type { RegisterDto, LoginDto, VerifyOtpDto, Tokens, ForgotPasswordDto, ResetPasswordDto, User } from '../types/auth.types';

export const authService = {
  // Ro'yxatdan o'tish
  async register(data: RegisterDto) {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  // OTP tekshirish
  async verifyOtp(data: VerifyOtpDto) {
    const response = await api.post('/auth/verify-otp', data);
    return response.data;
  },

  // Login
  async login(data: LoginDto): Promise<Tokens> {
    const response = await api.post('/auth/login', data);
    if (response.data.access_token) {
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('refresh_token', response.data.refresh_token);
    }
    return response.data;
  },

  // Get Current User Profile
  async getMe(): Promise<User> {
    const response = await api.get('/users/me');
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  },

  // Logout
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
    }
  },

  // Forgot Password
  async forgotPassword(data: ForgotPasswordDto) {
    const response = await api.post('/auth/forgot-password', data);
    return response.data;
  },

  // Reset Password
  async resetPassword(data: ResetPasswordDto) {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },
};
