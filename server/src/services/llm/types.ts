export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface LLMResponse {
  content: string;
  model: string;
}

export interface LLMService {
  sendMessage(messages: ChatMessage[], model?: string): Promise<LLMResponse>;
  getName(): string;
}
