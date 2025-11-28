/**
 * Centralized LLM Error Handling
 * 
 * This module provides structured error handling for all LLM API errors.
 * All LLM services should use these error types for consistent error responses.
 */

export type LLMErrorCode =
  | 'RATE_LIMIT_EXCEEDED'
  | 'QUOTA_EXCEEDED'
  | 'AUTHENTICATION_ERROR'
  | 'INVALID_API_KEY'
  | 'MODEL_NOT_FOUND'
  | 'CONTENT_FILTERED'
  | 'CONTEXT_LENGTH_EXCEEDED'
  | 'SERVICE_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export interface LLMErrorDetails {
  code: LLMErrorCode;
  message: string;
  userMessage: string; // User-friendly message
  provider: string;
  model?: string;
  httpStatus: number;
  retryAfter?: number; // Seconds until retry is allowed
  originalError?: unknown;
}

export class LLMError extends Error {
  public readonly code: LLMErrorCode;
  public readonly userMessage: string;
  public readonly provider: string;
  public readonly model?: string;
  public readonly httpStatus: number;
  public readonly retryAfter?: number;
  public readonly originalError?: unknown;

  constructor(details: LLMErrorDetails) {
    super(details.message);
    this.name = 'LLMError';
    this.code = details.code;
    this.userMessage = details.userMessage;
    this.provider = details.provider;
    this.model = details.model;
    this.httpStatus = details.httpStatus;
    this.retryAfter = details.retryAfter;
    this.originalError = details.originalError;
  }

  toJSON() {
    return {
      error: this.code,
      message: this.userMessage,
      provider: this.provider,
      model: this.model,
      retryAfter: this.retryAfter,
    };
  }
}

/**
 * Parse Gemini API errors into structured LLMError
 */
export function parseGeminiError(error: unknown, model?: string): LLMError {
  const provider = 'gemini';
  
  // Type guard for error with properties
  const err = error as { status?: number; statusText?: string; message?: string };
  const errorMessage = err.message || String(error);
  
  // Rate limit / Quota exceeded (429)
  if (err.status === 429 || errorMessage.includes('429') || errorMessage.includes('Too Many Requests')) {
    // Try to extract retry delay
    let retryAfter: number | undefined;
    const retryMatch = errorMessage.match(/retry in (\d+(?:\.\d+)?)/i);
    if (retryMatch) {
      retryAfter = Math.ceil(parseFloat(retryMatch[1]));
    }

    // Check if it's specifically quota exceeded
    if (errorMessage.includes('quota') || errorMessage.includes('Quota')) {
      return new LLMError({
        code: 'QUOTA_EXCEEDED',
        message: errorMessage,
        userMessage: `You've exceeded your Gemini API quota. ${retryAfter ? `Please try again in ${retryAfter} seconds.` : 'Please check your billing or try again later.'}`,
        provider,
        model,
        httpStatus: 429,
        retryAfter,
        originalError: error,
      });
    }

    return new LLMError({
      code: 'RATE_LIMIT_EXCEEDED',
      message: errorMessage,
      userMessage: `Too many requests to Gemini. ${retryAfter ? `Please wait ${retryAfter} seconds before trying again.` : 'Please slow down and try again.'}`,
      provider,
      model,
      httpStatus: 429,
      retryAfter,
      originalError: error,
    });
  }

  // Authentication errors (401, 403)
  if (err.status === 401 || err.status === 403 || 
      errorMessage.includes('API key') || errorMessage.includes('authentication') ||
      errorMessage.includes('unauthorized') || errorMessage.includes('forbidden')) {
    return new LLMError({
      code: 'AUTHENTICATION_ERROR',
      message: errorMessage,
      userMessage: 'Invalid or missing Gemini API key. Please check your configuration.',
      provider,
      model,
      httpStatus: 401,
      originalError: error,
    });
  }

  // Model not found (404)
  if (err.status === 404 || errorMessage.includes('not found') || errorMessage.includes('does not exist')) {
    return new LLMError({
      code: 'MODEL_NOT_FOUND',
      message: errorMessage,
      userMessage: `The model "${model || 'unknown'}" was not found. Please select a different model.`,
      provider,
      model,
      httpStatus: 404,
      originalError: error,
    });
  }

  // Content filtering
  if (errorMessage.includes('safety') || errorMessage.includes('blocked') || errorMessage.includes('filtered')) {
    return new LLMError({
      code: 'CONTENT_FILTERED',
      message: errorMessage,
      userMessage: 'Your message was blocked by content safety filters. Please rephrase and try again.',
      provider,
      model,
      httpStatus: 400,
      originalError: error,
    });
  }

  // Service unavailable (500, 502, 503)
  if (err.status === 500 || err.status === 502 || err.status === 503 || 
      errorMessage.includes('service') || errorMessage.includes('unavailable')) {
    return new LLMError({
      code: 'SERVICE_UNAVAILABLE',
      message: errorMessage,
      userMessage: 'Gemini service is temporarily unavailable. Please try again in a few moments.',
      provider,
      model,
      httpStatus: 503,
      originalError: error,
    });
  }

  // Network errors
  if (errorMessage.includes('network') || errorMessage.includes('ECONNREFUSED') || 
      errorMessage.includes('timeout') || errorMessage.includes('ETIMEDOUT')) {
    return new LLMError({
      code: 'NETWORK_ERROR',
      message: errorMessage,
      userMessage: 'Network error while connecting to Gemini. Please check your connection and try again.',
      provider,
      model,
      httpStatus: 503,
      originalError: error,
    });
  }

  // Default unknown error
  return new LLMError({
    code: 'UNKNOWN_ERROR',
    message: errorMessage,
    userMessage: 'An unexpected error occurred with Gemini. Please try again.',
    provider,
    model,
    httpStatus: 500,
    originalError: error,
  });
}

/**
 * Parse OpenAI API errors into structured LLMError
 */
export function parseOpenAIError(error: unknown, model?: string): LLMError {
  const provider = 'openai';
  
  // Type guard for OpenAI error structure
  const err = error as { 
    status?: number; 
    code?: string; 
    message?: string;
    error?: { message?: string; type?: string; code?: string };
  };
  const errorMessage = err.message || err.error?.message || String(error);
  const errorCode = err.code || err.error?.code;
  const errorType = err.error?.type;
  const status = err.status;

  // Rate limit (429)
  if (status === 429 || errorCode === 'rate_limit_exceeded' || errorType === 'rate_limit_error') {
    return new LLMError({
      code: 'RATE_LIMIT_EXCEEDED',
      message: errorMessage,
      userMessage: 'Too many requests to OpenAI. Please wait a moment before trying again.',
      provider,
      model,
      httpStatus: 429,
      originalError: error,
    });
  }

  // Quota exceeded
  if (errorCode === 'insufficient_quota' || errorMessage.includes('quota') || 
      errorMessage.includes('billing')) {
    return new LLMError({
      code: 'QUOTA_EXCEEDED',
      message: errorMessage,
      userMessage: 'OpenAI quota exceeded. Please check your billing and usage limits.',
      provider,
      model,
      httpStatus: 429,
      originalError: error,
    });
  }

  // Authentication errors (401)
  if (status === 401 || errorCode === 'invalid_api_key' || errorType === 'authentication_error') {
    return new LLMError({
      code: 'AUTHENTICATION_ERROR',
      message: errorMessage,
      userMessage: 'Invalid or missing OpenAI API key. Please check your configuration.',
      provider,
      model,
      httpStatus: 401,
      originalError: error,
    });
  }

  // Model not found (404)
  if (status === 404 || errorCode === 'model_not_found') {
    return new LLMError({
      code: 'MODEL_NOT_FOUND',
      message: errorMessage,
      userMessage: `The model "${model || 'unknown'}" was not found. Please select a different model.`,
      provider,
      model,
      httpStatus: 404,
      originalError: error,
    });
  }

  // Context length exceeded
  if (errorCode === 'context_length_exceeded' || errorMessage.includes('maximum context length')) {
    return new LLMError({
      code: 'CONTEXT_LENGTH_EXCEEDED',
      message: errorMessage,
      userMessage: 'The conversation is too long. Please start a new chat or reduce your message length.',
      provider,
      model,
      httpStatus: 400,
      originalError: error,
    });
  }

  // Content filtering
  if (errorCode === 'content_policy_violation' || errorMessage.includes('content policy')) {
    return new LLMError({
      code: 'CONTENT_FILTERED',
      message: errorMessage,
      userMessage: 'Your message was blocked by content filters. Please rephrase and try again.',
      provider,
      model,
      httpStatus: 400,
      originalError: error,
    });
  }

  // Service unavailable (500, 502, 503)
  if (status === 500 || status === 502 || status === 503 || errorType === 'server_error') {
    return new LLMError({
      code: 'SERVICE_UNAVAILABLE',
      message: errorMessage,
      userMessage: 'OpenAI service is temporarily unavailable. Please try again in a few moments.',
      provider,
      model,
      httpStatus: 503,
      originalError: error,
    });
  }

  // Network errors
  if (errorMessage.includes('network') || errorMessage.includes('ECONNREFUSED') || 
      errorMessage.includes('timeout') || errorMessage.includes('ETIMEDOUT')) {
    return new LLMError({
      code: 'NETWORK_ERROR',
      message: errorMessage,
      userMessage: 'Network error while connecting to OpenAI. Please check your connection and try again.',
      provider,
      model,
      httpStatus: 503,
      originalError: error,
    });
  }

  // Default unknown error
  return new LLMError({
    code: 'UNKNOWN_ERROR',
    message: errorMessage,
    userMessage: 'An unexpected error occurred with OpenAI. Please try again.',
    provider,
    model,
    httpStatus: 500,
    originalError: error,
  });
}

/**
 * Check if an error is an LLMError
 */
export function isLLMError(error: unknown): error is LLMError {
  return error instanceof LLMError;
}
