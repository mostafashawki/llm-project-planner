import { GoogleGenerativeAI } from '@google/generative-ai';
import { LLMService, ChatMessage, LLMResponse } from './types';
import { SYSTEM_PROMPT } from '../../config/llm-models';
import { parseGeminiError } from '../../utils/llm-errors';

export class GeminiService implements LLMService {
  private client: GoogleGenerativeAI;
  private defaultModel: string;

  constructor(apiKey?: string, defaultModel?: string) {
    const key = apiKey || process.env.GOOGLE_API_KEY;
    if (!key) {
      throw new Error('Google API key is required. Set GOOGLE_API_KEY environment variable.');
    }
    this.client = new GoogleGenerativeAI(key);
    this.defaultModel = defaultModel || 'gemini-flash-lite-latest'; // Fallback only
  }

  getName(): string {
    return 'gemini';
  }

  async sendMessage(messages: ChatMessage[], model?: string): Promise<LLMResponse> {
    const modelToUse = model || this.defaultModel;

    try {
      const genModel = this.client.getGenerativeModel({ model: modelToUse });

      // Convert messages to Gemini format
      // Gemini uses 'user' and 'model' roles
      const geminiMessages = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      // Prepend system message as a user message
      const allMessages = [
        { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
        { role: 'model', parts: [{ text: 'Understood. I will format project plans as JSON when requested.' }] },
        ...geminiMessages,
      ];

      // Start chat with history
      const chat = genModel.startChat({
        history: allMessages.slice(0, -1), // All but the last message
      });

      // Send the last message
      const lastMessage = allMessages[allMessages.length - 1];
      const result = await chat.sendMessage(lastMessage.parts[0].text);
      const response = await result.response;
      const content = response.text();

      return {
        content,
        model: modelToUse,
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      throw parseGeminiError(error, modelToUse);
    }
  }
}
