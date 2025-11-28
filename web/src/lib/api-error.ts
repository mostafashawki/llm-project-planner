/**
 * Centralized API Error Handling
 * 
 * This module provides a single place for handling all API errors in the frontend.
 * All HTTP requests flow through this error handler for consistent error management.
 */

import type { AxiosError } from 'axios';

export type ApiErrorCode =
  | 'RATE_LIMIT_EXCEEDED'
  | 'QUOTA_EXCEEDED'
  | 'AUTHENTICATION_ERROR'
  | 'INVALID_API_KEY'
  | 'MODEL_NOT_FOUND'
  | 'CONTENT_FILTERED'
  | 'CONTEXT_LENGTH_EXCEEDED'
  | 'SERVICE_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'NOT_FOUND'
  | 'BAD_REQUEST'
  | 'INTERNAL_ERROR'
  | 'UNKNOWN_ERROR';

export interface ApiErrorResponse {
  error: ApiErrorCode;
  message: string;
  provider?: string;
  model?: string;
  retryAfter?: number;
}

export class ApiError extends Error {
  public readonly code: ApiErrorCode;
  public readonly userMessage: string;
  public readonly httpStatus: number;
  public readonly provider?: string;
  public readonly model?: string;
  public readonly retryAfter?: number;

  constructor(params: {
    code: ApiErrorCode;
    message: string;
    userMessage: string;
    httpStatus: number;
    provider?: string;
    model?: string;
    retryAfter?: number;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.code = params.code;
    this.userMessage = params.userMessage;
    this.httpStatus = params.httpStatus;
    this.provider = params.provider;
    this.model = params.model;
    this.retryAfter = params.retryAfter;
  }

  /**
   * Check if this error can be retried
   */
  isRetryable(): boolean {
    return ['RATE_LIMIT_EXCEEDED', 'SERVICE_UNAVAILABLE', 'NETWORK_ERROR'].includes(this.code);
  }
}

/**
 * Parse an Axios error response into a structured ApiError
 */
export function parseApiError(error: AxiosError<ApiErrorResponse>): ApiError {
  // Network errors (no response)
  if (!error.response) {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return new ApiError({
        code: 'NETWORK_ERROR',
        message: 'Request timeout',
        userMessage: 'The request took too long. Please check your connection and try again.',
        httpStatus: 0,
      });
    }
    
    return new ApiError({
      code: 'NETWORK_ERROR',
      message: error.message || 'Network error',
      userMessage: 'Unable to connect to the server. Please check your internet connection.',
      httpStatus: 0,
    });
  }

  const { status, data } = error.response;

  // If the server sent a structured error response, use it
  if (data && typeof data === 'object' && 'error' in data) {
    const serverError = data as ApiErrorResponse;
    return new ApiError({
      code: serverError.error || 'UNKNOWN_ERROR',
      message: serverError.message,
      userMessage: serverError.message,
      httpStatus: status,
      provider: serverError.provider,
      model: serverError.model,
      retryAfter: serverError.retryAfter,
    });
  }

  // Fallback for unstructured errors
  switch (status) {
    case 400:
      return new ApiError({
        code: 'BAD_REQUEST',
        message: 'Bad request',
        userMessage: 'Invalid request. Please check your input and try again.',
        httpStatus: status,
      });
    
    case 401:
      return new ApiError({
        code: 'AUTHENTICATION_ERROR',
        message: 'Unauthorized',
        userMessage: 'Authentication failed. Please check your credentials.',
        httpStatus: status,
      });
    
    case 404:
      return new ApiError({
        code: 'NOT_FOUND',
        message: 'Not found',
        userMessage: 'The requested resource was not found.',
        httpStatus: status,
      });
    
    case 429:
      return new ApiError({
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests',
        userMessage: 'Too many requests. Please wait a moment and try again.',
        httpStatus: status,
      });
    
    case 500:
    case 502:
    case 503:
      return new ApiError({
        code: 'SERVICE_UNAVAILABLE',
        message: 'Service unavailable',
        userMessage: 'The server is temporarily unavailable. Please try again later.',
        httpStatus: status,
      });
    
    default:
      return new ApiError({
        code: 'UNKNOWN_ERROR',
        message: `HTTP error ${status}`,
        userMessage: 'An unexpected error occurred. Please try again.',
        httpStatus: status,
      });
  }
}

/**
 * Check if an error is an ApiError
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Get a user-friendly error message from any error
 */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.userMessage;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
}
