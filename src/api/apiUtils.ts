/**
 * API Utility Functions
 * Helper functions for common API operations
 */

import { AxiosError } from 'axios';

/**
 * Extract error message from API response
 */
export const getErrorMessage = (error: any): string => {
  if (error instanceof AxiosError) {
    // Server returned error response
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    // HTTP status messages
    if (error.status === 401) {
      return 'Unauthorized. Please login again.';
    }
    if (error.status === 403) {
      return 'Forbidden. You do not have permission.';
    }
    if (error.status === 404) {
      return 'Resource not found.';
    }
    if (error.status === 500) {
      return 'Server error. Please try again later.';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unknown error occurred';
};

/**
 * Check if error is a network error
 */
export const isNetworkError = (error: any): boolean => {
  return error instanceof AxiosError && !error.response;
};

/**
 * Check if error is a server error
 */
export const isServerError = (error: any): boolean => {
  return error instanceof AxiosError && (error.status ?? 0) >= 500;
};

/**
 * Check if error is a client error
 */
export const isClientError = (error: any): boolean => {
  return error instanceof AxiosError && (error.status ?? 0) >= 400 && (error.status ?? 0) < 500;
};

/**
 * Check if error is unauthorized
 */
export const isUnauthorizedError = (error: any): boolean => {
  return error instanceof AxiosError && error.status === 401;
};

/**
 * Format query parameters object to URL string
 */
export const formatQueryParams = (params: Record<string, any>): string => {
  const validParams = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ''
  );

  if (validParams.length === 0) return '';

  const queryString = validParams
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        return value.map((v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`).join('&');
      }
      return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
    })
    .join('&');

  return `?${queryString}`;
};

/**
 * Retry request with exponential backoff
 */
export const retryRequest = async <T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  delay = 1000
): Promise<T> => {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxAttempts) {
        // Exponential backoff: 1s, 2s, 4s
        await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, attempt - 1)));
      }
    }
  }

  throw lastError ?? new Error('Request failed after max retries');
};

/**
 * Create a timeout promise
 */
export const createTimeoutPromise = <T>(ms: number): Promise<T> => {
  return new Promise<T>((_, reject) =>
    setTimeout(() => reject(new Error('Request timeout')), ms)
  );
};

/**
 * Race promise with timeout
 */
export const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> => {
  return Promise.race([promise, createTimeoutPromise<T>(ms)]);
};

/**
 * Format pagination params
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export const formatPaginationParams = (params: PaginationParams) => {
  const cleaned: any = {};

  if (params.page !== undefined) {
    cleaned.page = Math.max(1, params.page);
  }

  if (params.limit !== undefined) {
    cleaned.limit = Math.max(1, Math.min(100, params.limit)); // Max 100 per page
  }

  if (params.offset !== undefined) {
    cleaned.offset = Math.max(0, params.offset);
  }

  return cleaned;
};

/**
 * Format filter params - remove empty values
 */
export const formatFilterParams = (filters: Record<string, any>) => {
  return Object.entries(filters).reduce(
    (acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        acc[key] = value;
      }
      return acc;
    },
    {} as Record<string, any>
  );
};

/**
 * Create abort controller for request cancellation
 */
export const createCancellableRequest = () => {
  const controller = new AbortController();
  const signal = controller.signal;

  return {
    signal,
    cancel: () => controller.abort(),
    isCancelled: () => signal.aborted,
  };
};

/**
 * Handle API response
 */
export const handleApiResponse = <T>(data: any): T => {
  if (data?.success === false) {
    throw new Error(data?.message || 'API request failed');
  }

  return data?.data || data;
};

/**
 * Validate email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number (basic validation)
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s+\-()]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

/**
 * Validate password strength
 */
export const validatePasswordStrength = (
  password: string
): { score: number; message: string } => {
  let score = 0;
  let message = '';

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;

  switch (score) {
    case 0:
    case 1:
      message = 'Weak password';
      break;
    case 2:
    case 3:
      message = 'Fair password';
      break;
    case 4:
      message = 'Good password';
      break;
    case 5:
      message = 'Strong password';
      break;
  }

  return { score, message };
};
