/**
 * API Error Handling & Retry Logic
 * Provides utilities for handling API errors and implementing exponential backoff
 */

import {AxiosError} from 'axios';
import type {ApiException, ApiError} from '../types/api';

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * Parse error response from API
 */
export const parseApiError = (error: any): ApiError => {
  if (error.response?.data) {
    return {
      statusCode: error.response.status,
      message: error.response.data.message || error.response.statusText,
      error: error.response.data.error,
      details: error.response.data.details,
    };
  }

  if (error.message) {
    return {
      statusCode: error.code ? parseInt(error.code) : 0,
      message: error.message,
    };
  }

  return {
    statusCode: 0,
    message: 'Unknown error occurred',
  };
};

/**
 * Check if error is retryable (network error, 5xx, 408, 429)
 */
export const isRetryableError = (error: AxiosError): boolean => {
  const status = error.response?.status;

  // Network errors are retryable
  if (!error.response) {
    return true;
  }

  // Server errors, timeout, and rate limit are retryable
  return status ? status >= 500 || status === 408 || status === 429 : false;
};

/**
 * Check if error is authentication-related
 */
export const isAuthError = (error: AxiosError): boolean => {
  return error.response?.status === 401;
};

/**
 * Check if error is authorization-related
 */
export const isAuthorizationError = (error: AxiosError): boolean => {
  return error.response?.status === 403;
};

/**
 * Format error message for display to user
 */
export const formatErrorMessage = (error: any): string => {
  if (typeof error === 'string') {
    return error;
  }

  const apiError = parseApiError(error);

  // User-friendly messages for common errors
  const userMessages: Record<number, string> = {
    0: 'Network error. Please check your connection.',
    400: 'Invalid request. Please check your input.',
    401: 'Session expired. Please login again.',
    403: 'You do not have permission for this action.',
    404: 'Resource not found.',
    408: 'Request timeout. Please try again.',
    429: 'Too many requests. Please wait a moment.',
    500: 'Server error. Please try again later.',
    503: 'Service temporarily unavailable.',
  };

  return userMessages[apiError.statusCode] || apiError.message || 'An error occurred';
};

// ============================================================================
// RETRY LOGIC
// ============================================================================

export interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  jitterFactor: number;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
  jitterFactor: 0.1,
};

/**
 * Calculate delay with exponential backoff and jitter
 */
export const calculateBackoffDelay = (
  attemptNumber: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
): number => {
  const exponentialDelay = Math.min(
    config.initialDelayMs * Math.pow(config.backoffMultiplier, attemptNumber),
    config.maxDelayMs,
  );

  // Add random jitter to prevent thundering herd
  const jitter = exponentialDelay * config.jitterFactor * Math.random();

  return exponentialDelay + jitter;
};

/**
 * Sleep/delay for specified milliseconds
 */
export const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Retry async function with exponential backoff
 */
export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
  onRetry?: (attempt: number, error: Error) => void,
): Promise<T> => {
  let lastError: Error = new Error('Unknown error');

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Check if error is retryable
      if (error instanceof AxiosError && !isRetryableError(error)) {
        throw error;
      }

      // If this was the last attempt, throw the error
      if (attempt === config.maxRetries) {
        throw lastError;
      }

      // Calculate backoff delay
      const waitTime = calculateBackoffDelay(attempt, config);

      // Call retry callback if provided
      if (onRetry) {
        onRetry(attempt + 1, lastError);
      }

      // Wait before retrying
      await delay(waitTime);
    }
  }

  throw lastError;
};

// ============================================================================
// ERROR RECOVERY HANDLERS
// ============================================================================

/**
 * Callback for handling token refresh errors
 */
export type OnTokenRefreshError = () => Promise<void>;

/**
 * Handler for 401 unauthorized errors
 */
export const handle401Error = async (
  onTokenRefreshError: OnTokenRefreshError,
): Promise<void> => {
  try {
    // Attempt token refresh (handled by interceptor)
    // If this reaches here, token refresh failed
    await onTokenRefreshError();
  } catch (error) {
    console.error('Failed to handle 401 error:', error);
  }
};

/**
 * Handler for 429 rate limit errors
 */
export const handle429Error = (retryAfter?: number): Promise<void> => {
  const waitTime = retryAfter || 60000; // Default 60 seconds
  console.warn(`Rate limited. Waiting ${waitTime}ms before retry.`);
  return delay(waitTime);
};

/**
 * Handler for network errors
 */
export const handleNetworkError = (): string => {
  return 'Network connection error. Please check your internet connection.';
};
