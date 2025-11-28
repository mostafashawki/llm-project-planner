/**
 * LLM Model Configuration - Single Source of Truth
 * 
 * UPDATE THIS FILE when models change.
 * All model names, labels, and defaults are defined here.
 */

export type LLMProvider = "openai" | "gemini";

export interface ModelInfo {
  id: string;
  label: string;
}

export interface ProviderConfig {
  label: string;
  models: ModelInfo[];
  defaultModel: string;
}

/**
 * All available LLM providers and their models
 * 
 * To add/remove models:
 * 1. Update the models array for the provider
 * 2. Update defaultModel if needed
 */
export const LLM_PROVIDERS: Record<LLMProvider, ProviderConfig> = {
  openai: {
    label: "OpenAI",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4o-mini", label: "GPT-4o Mini" },
      { id: "gpt-4-turbo", label: "GPT-4 Turbo" },
      { id: "gpt-3.5-turbo", label: "GPT-3.5 Turbo" },
    ],
  },
  gemini: {
    label: "Google",
    defaultModel: "gemini-flash-lite-latest",
    models: [
      { id: "gemini-flash-lite-latest", label: "Gemini Flash Lite" },
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
      { id: "gemini-3-pro-preview", label: "Gemini 3 Pro Preview" },
    ],
  },
};

/**
 * Default provider for new chats
 */
export const DEFAULT_PROVIDER: LLMProvider = "openai";

/**
 * Get the default model for a provider
 */
export function getDefaultModel(provider: LLMProvider): string {
  return LLM_PROVIDERS[provider].defaultModel;
}

/**
 * Get all model IDs for a provider
 */
export function getModelIds(provider: LLMProvider): string[] {
  return LLM_PROVIDERS[provider].models.map((m) => m.id);
}

/**
 * Get all provider keys
 */
export function getProviderKeys(): LLMProvider[] {
  return Object.keys(LLM_PROVIDERS) as LLMProvider[];
}
