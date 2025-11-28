import axios, { AxiosError } from "axios";
import { parseApiError, type ApiErrorResponse } from "../lib/api-error";

export const apiClient = axios.create({
  baseURL: "http://localhost:8008",
  headers: {
    Authorization: "richard",
  },
  timeout: 60000, // 60 second timeout for LLM requests
});

/**
 * Centralized error interceptor
 * 
 * All HTTP errors flow through this single point for consistent handling.
 * This transforms raw Axios errors into structured ApiError objects.
 */
apiClient.interceptors.response.use(
  // Success handler - pass through unchanged
  (response) => response,
  
  // Error handler - transform into ApiError
  (error: AxiosError<ApiErrorResponse>) => {
    const apiError = parseApiError(error);
    
    // Log errors for debugging (can be enhanced with proper logging service)
    console.error('[API Error]', {
      code: apiError.code,
      message: apiError.userMessage,
      httpStatus: apiError.httpStatus,
      provider: apiError.provider,
      model: apiError.model,
      retryAfter: apiError.retryAfter,
    });
    
    // Re-throw as ApiError for consistent handling downstream
    return Promise.reject(apiError);
  }
);