import OpenAI from 'openai';
import { LLMService, ChatMessage, LLMResponse } from './types';
import { SYSTEM_PROMPT } from '../../config/llm-models';
import { parseOpenAIError } from '../../utils/llm-errors';

export class OpenAIService implements LLMService {
  private client: OpenAI;
  private defaultModel: string;

  constructor(apiKey?: string, defaultModel?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY,
    });
    this.defaultModel = defaultModel || 'gpt-4o-mini'; // Fallback only
  }

  getName(): string {
    return 'openai';
  }

  async sendMessage(messages: ChatMessage[], model?: string): Promise<LLMResponse> {
    const modelToUse = model || this.defaultModel;
    
    const systemPrompt: ChatMessage = {
      role: 'system',
      content: SYSTEM_PROMPT
    };

    const messagesWithSystem = [systemPrompt, ...messages];

    try {
      const completion = await this.client.chat.completions.create({
        model: modelToUse,
        messages: messagesWithSystem.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      });

      const content = completion.choices[0]?.message?.content || '';

      return {
        content,
        model: modelToUse,
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw parseOpenAIError(error, modelToUse);
    }
  }
}
