import axiosInstance from '@/api/axiosInstance';
import { API_ENDPOINTS } from '@/api/apiConfig';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
  PasswordChangeRequest,
  PasswordResetRequest,
  PasswordResetConfirm,
} from '@/types/authTypes';

class AuthService {
  /**
   * Login user with email and password
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );

      // Store token in localStorage
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Register new user
   */
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.REGISTER,
        userData
      );

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    try {
      const response = await axiosInstance.get<{ data: User }>(
        API_ENDPOINTS.AUTH.GET_PROFILE
      );
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userData: Partial<User>): Promise<User> {
    try {
      const response = await axiosInstance.put<{ data: User }>(
        API_ENDPOINTS.AUTH.UPDATE_PROFILE,
        userData
      );
      localStorage.setItem('user', JSON.stringify(response.data.data));
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Change password
   */
  async changePassword(
    passwordData: PasswordChangeRequest
  ): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.PASSWORD_CHANGE,
        passwordData
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(
    data: PasswordResetRequest
  ): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.PASSWORD_RESET,
        data
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Confirm password reset with token
   */
  async confirmPasswordReset(
    data: PasswordResetConfirm
  ): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.PASSWORD_RESET_CONFIRM,
        data
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.VERIFY_EMAIL,
        { token }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Resend verification email
   */
  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.RESEND_EMAIL,
        { email }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<{ token: string }> {
    try {
      const response = await axiosInstance.post<{ token: string }>(
        API_ENDPOINTS.AUTH.REFRESH_TOKEN
      );

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('authToken', response.data.token);
      }

      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    if (typeof window !== 'undefined') {
      return !!(localStorage.getItem('token') || localStorage.getItem('authToken'));
    }
    return false;
  }

  /**
   * Get stored user from localStorage
   */
  getStoredUser(): User | null {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    }
    return null;
  }

  /**
   * Handle API errors
   */
  private handleError(error: any): Error {
    if (error.response?.data?.message) {
      return new Error(error.response.data.message);
    }
    if (error.message) {
      return new Error(error.message);
    }
    return new Error('An unknown error occurred');
  }
}

export default new AuthService();
