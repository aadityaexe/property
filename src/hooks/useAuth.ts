'use client';

import { useState, useCallback, useEffect } from 'react';
import authService from '@/services/authService';
import {
  LoginRequest,
  RegisterRequest,
  User,
  AuthResponse,
  PasswordChangeRequest,
  PasswordResetRequest,
} from '@/types/authTypes';

interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (userData: RegisterRequest) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  getProfile: () => Promise<User>;
  updateProfile: (userData: Partial<User>) => Promise<User>;
  changePassword: (passwordData: PasswordChangeRequest) => Promise<void>;
  requestPasswordReset: (data: PasswordResetRequest) => Promise<void>;
  clearError: () => void;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const storedUser = authService.getStoredUser();

    if (token && storedUser) {
      setUser(storedUser);
      setIsAuthenticated(true);
    }
  }, []);

  const handleError = useCallback((err: any) => {
    const errorMessage = err instanceof Error ? err.message : 'An error occurred';
    setError(errorMessage);
    throw err;
  }, []);

  const login = useCallback(
    async (credentials: LoginRequest): Promise<AuthResponse> => {
      try {
        setLoading(true);
        setError(null);
        const response = await authService.login(credentials);
        setUser(response.user);
        setIsAuthenticated(true);
        return response;
      } catch (err) {
        return handleError(err);
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  const register = useCallback(
    async (userData: RegisterRequest): Promise<AuthResponse> => {
      try {
        setLoading(true);
        setError(null);
        const response = await authService.register(userData);
        setUser(response.user);
        setIsAuthenticated(true);
        return response;
      } catch (err) {
        return handleError(err);
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  const logout = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await authService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      return handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const getProfile = useCallback(async (): Promise<User> => {
    try {
      setLoading(true);
      setError(null);
      const profile = await authService.getProfile();
      setUser(profile);
      return profile;
    } catch (err) {
      return handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const updateProfile = useCallback(
    async (userData: Partial<User>): Promise<User> => {
      try {
        setLoading(true);
        setError(null);
        const updatedUser = await authService.updateProfile(userData);
        setUser(updatedUser);
        return updatedUser;
      } catch (err) {
        return handleError(err);
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  const changePassword = useCallback(
    async (passwordData: PasswordChangeRequest): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        await authService.changePassword(passwordData);
      } catch (err) {
        return handleError(err);
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  const requestPasswordReset = useCallback(
    async (data: PasswordResetRequest): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        await authService.requestPasswordReset(data);
      } catch (err) {
        return handleError(err);
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    getProfile,
    updateProfile,
    changePassword,
    requestPasswordReset,
    clearError,
  };
};
