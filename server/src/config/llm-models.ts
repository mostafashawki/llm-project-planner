/**
 * LLM Model Configuration - Single Source of Truth
 * 
 * UPDATE THIS FILE when models or prompts change.
 * All model names, labels, defaults, and system prompts are defined here.
 */

export type LLMProvider = 'openai' | 'gemini';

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
 * System prompt sent to all LLMs
 * This instructs the AI how to format project plans
 */
export const SYSTEM_PROMPT = `You are an intelligent project management assistant. 
When the user asks for a "project plan" or similar wording, 
respond with a JSON object embedded in your message using this exact format:

\`\`\`json
{
  "type": "project-plan",
  "workstreams": [
    {
      "id": "A",
      "title": "Workstream Title",
      "description": "Brief description",
      "deliverables": [
        {
          "title": "Deliverable Title",
          "description": "Detailed description of the deliverable"
        }
      ]
    }
  ]
}
\`\`\`

You can include the project plan anywhere in your message - 
at the beginning, middle, or end. 
Make sure to wrap it in markdown code blocks with the json language identifier.
DO NOT respond with a JSON object unless you understand the user is requesting a project plan,
by using phrases like "project plan", "I want to establish a new project", "give me a roadmap", etc.
1. GENERAL QUERIES:
If the user asks a general question (e.g., "What is the difference between X and Y?", "Write an email"), answer normally in plain text.
2. PROJECT PLANS:
ONLY if the user explicitly asks to "create a plan", "make a project plan", or "outline a strategy", you must generate the response in the specific JSON format wrapped in a "json-project-plan" code block.

Example:
User: "e-cars vs e-power cars"
Assistant: "Electric cars run on batteries, while..." (Plain text)

User: "Create a roll-out plan for e-cars"
Assistant: json-project-plan { ... }`;

/**
 * All available LLM providers and their models
 * 
 * To add/remove models:
 * 1. Update the models array for the provider
 * 2. Update defaultModel if needed
 */
export const LLM_PROVIDERS: Record<LLMProvider, ProviderConfig> = {
  openai: {
    label: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    models: [
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { id: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
      { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
    ],
  },
  gemini: {
    label: 'Google',
    defaultModel: 'gemini-flash-lite-latest',
    models: [
      { id: 'gemini-flash-lite-latest', label: 'Gemini Flash Lite' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
      { id: 'gemini-3-pro-preview', label: 'Gemini 3 Pro Preview' },
    ],
  },
};

/**
 * Default provider for new chats
 */
export const DEFAULT_PROVIDER: LLMProvider = 'openai';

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
  return LLM_PROVIDERS[provider].models.map(m => m.id);
}

/**
 * Get all provider keys
 */
export function getProviderKeys(): LLMProvider[] {
  return Object.keys(LLM_PROVIDERS) as LLMProvider[];
}
