import { randomUUID } from 'crypto';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Chat {
  id: string;
  name: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model?: string;
  provider?: string;
}

/**
 * In-memory chat storage
 * For production, this would be replaced with a database
 */
class ChatStore {
  private chats: Map<string, Chat> = new Map();

  createChat(name?: string, provider?: string, model?: string): Chat {
    const chat: Chat = {
      id: randomUUID(),
      name: name || `Chat ${this.chats.size + 1}`,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      provider,
      model,
    };
    this.chats.set(chat.id, chat);
    return chat;
  }

  getChat(id: string): Chat | undefined {
    return this.chats.get(id);
  }

  getAllChats(): Chat[] {
    return Array.from(this.chats.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  addMessage(chatId: string, role: 'user' | 'assistant', content: string): Message | null {
    const chat = this.chats.get(chatId);
    if (!chat) return null;

    const message: Message = {
      id: randomUUID(),
      role,
      content,
      timestamp: Date.now(),
    };

    chat.messages.push(message);
    chat.updatedAt = Date.now();
    return message;
  }

  updateChatSettings(chatId: string, provider?: string, model?: string): Chat | null {
    const chat = this.chats.get(chatId);
    if (!chat) return null;

    if (provider !== undefined) chat.provider = provider;
    if (model !== undefined) chat.model = model;
    chat.updatedAt = Date.now();
    
    return chat;
  }

  deleteChat(id: string): boolean {
    return this.chats.delete(id);
  }

  clear(): void {
    this.chats.clear();
  }
}

// Singleton instance
export const chatStore = new ChatStore();
