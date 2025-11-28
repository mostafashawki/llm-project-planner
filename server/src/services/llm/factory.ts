import { LLMService } from './types';
import { OpenAIService } from './openai';
import { GeminiService } from './gemini';
import { 
  getDefaultModel, 
  getModelIds,
  type LLMProvider 
} from '../../config/llm-models';

// Re-export types from config
export type { LLMProvider } from '../../config/llm-models';

/**
 * Factory function to create LLM service instances
 * Dependency Inversion - main code doesn't know which LLM it's using
 */
export function getLLMService(provider: LLMProvider = 'openai'): LLMService {
  const defaultModel = getDefaultModel(provider);
  
  switch (provider) {
    case 'openai':
      return new OpenAIService(undefined, defaultModel);
    case 'gemini':
      return new GeminiService(undefined, defaultModel);
    default:
      throw new Error(`Unknown LLM provider: ${provider}`);
  }
}

/**
 * Get available models for a given provider
 */
export function getAvailableModels(provider: LLMProvider): string[] {
  return getModelIds(provider);
}
