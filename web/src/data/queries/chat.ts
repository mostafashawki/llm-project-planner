import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Chat {
  id: string;
  name: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  provider?: string;
  model?: string;
}

export interface ChatSummary {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
  provider?: string;
  model?: string;
}

// Query Keys
export const chatKeys = {
  all: ["chats"] as const,
  lists: () => [...chatKeys.all, "list"] as const,
  list: () => [...chatKeys.lists()] as const,
  details: () => [...chatKeys.all, "detail"] as const,
  detail: (id: string) => [...chatKeys.details(), id] as const,
};

// Fetch all chats (summary)
export function useChats() {
  return useQuery({
    queryKey: chatKeys.list(),
    queryFn: async () => {
      const response = await apiClient.get<{ chats: ChatSummary[] }>(
        "/chat"
      );
      return response.data.chats;
    },
  });
}

// Fetch a specific chat with all messages
export function useChat(chatId: string | null) {
  return useQuery({
    queryKey: chatKeys.detail(chatId || ""),
    queryFn: async () => {
      if (!chatId) return null;
      const response = await apiClient.get<Chat>(`/chat/${chatId}`);
      return response.data;
    },
    enabled: !!chatId,
  });
}

// Create a new chat
export function useCreateChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params?: {
      name?: string;
      provider?: string;
      model?: string;
    }) => {
      const response = await apiClient.post<Chat>("/chat", params || {});
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}

// Send a message to a chat
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      chatId: string;
      message: string;
      provider?: string;
      model?: string;
    }) => {
      const { chatId, message, provider, model } = params;
      const response = await apiClient.post<{
        userMessage: Message;
        assistantMessage: Message;
        model: string;
      }>(`/chat/${chatId}/message`, { message, provider, model });
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Invalidate the specific chat to refetch messages
      queryClient.invalidateQueries({
        queryKey: chatKeys.detail(variables.chatId),
      });
      // Also invalidate the list to update timestamps
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}

// Update chat settings (provider/model)
export function useUpdateChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      chatId: string;
      provider?: string;
      model?: string;
    }) => {
      const { chatId, ...settings } = params;
      const response = await apiClient.patch<Chat>(
        `/chat/${chatId}`,
        settings
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: chatKeys.detail(variables.chatId),
      });
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}

// Delete a chat
export function useDeleteChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (chatId: string) => {
      await apiClient.delete(`/chat/${chatId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}

// Fetch available models for a provider
export function useModels(provider: string) {
  return useQuery({
    queryKey: ["models", provider],
    queryFn: async () => {
      const response = await apiClient.get<{
        provider: string;
        models: string[];
      }>(`/chat/models/${provider}`);
      return response.data.models;
    },
    enabled: !!provider,
  });
}
