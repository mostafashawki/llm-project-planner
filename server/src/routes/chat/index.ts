import { FastifyPluginAsync } from 'fastify';
import { chatStore } from '../../domain/chat-store';
import { getLLMService, type LLMProvider, getAvailableModels } from '../../services/llm';
import { isLLMError } from '../../utils/llm-errors';

const chat: FastifyPluginAsync = async (fastify): Promise<void> => {
  // GET /chat - List all chats
  fastify.get('/', async (request, reply) => {
    try {
      const chats = chatStore.getAllChats();
      return reply.send({
        chats: chats.map(chat => ({
          id: chat.id,
          name: chat.name,
          createdAt: chat.createdAt,
          updatedAt: chat.updatedAt,
          messageCount: chat.messages.length,
          provider: chat.provider,
          model: chat.model,
        }))
      });
    } catch (error) {
      return reply.code(500).send({
        error: 'Failed to fetch chats',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // POST /chat - Create a new chat
  fastify.post<{
    Body: { name?: string; provider?: LLMProvider; model?: string };
  }>('/', async (request, reply) => {
    try {
      const { name, provider, model } = request.body;
      const chat = chatStore.createChat(name, provider, model);
      return reply.code(201).send(chat);
    } catch (error) {
      return reply.code(500).send({
        error: 'Failed to create chat',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // GET /chat/:id - Get a specific chat with all messages
  fastify.get<{
    Params: { id: string };
  }>('/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const chat = chatStore.getChat(id);
      
      if (!chat) {
        return reply.code(404).send({ error: 'Chat not found' });
      }

      return reply.send(chat);
    } catch (error) {
      return reply.code(500).send({
        error: 'Failed to fetch chat',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // POST /chat/:id/message - Send a message to the chat
  fastify.post<{
    Params: { id: string };
    Body: { message: string; provider?: LLMProvider; model?: string };
  }>('/:id/message', async (request, reply) => {
    try {
      const { id } = request.params;
      const { message, provider, model } = request.body;

      const chat = chatStore.getChat(id);
      if (!chat) {
        return reply.code(404).send({ error: 'Chat not found' });
      }

      // Validation
      if (!message || message.trim().length === 0) {
        return reply.code(400).send({ error: 'Message cannot be empty' });
      }

      // Add user message
      const userMessage = chatStore.addMessage(id, 'user', message);
      if (!userMessage) {
        return reply.code(500).send({ error: 'Failed to add message' });
      }

      // Determine which LLM to use
      const llmProvider = (provider || chat.provider || 'openai') as LLMProvider;
      const llmModel = model || chat.model;
      
      // Update chat settings if provider/model changed
      if (provider || model) {
        chatStore.updateChatSettings(id, provider, model);
      }

      // Get LLM service
      const llmService = getLLMService(llmProvider);

      // Prepare message history for LLM
      const updatedChat = chatStore.getChat(id);
      if (!updatedChat) {
        return reply.code(500).send({ error: 'Chat state error' });
      }

      const messageHistory = updatedChat.messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Get response from LLM
      const llmResponse = await llmService.sendMessage(messageHistory, llmModel);

      // Add assistant message
      const assistantMessage = chatStore.addMessage(id, 'assistant', llmResponse.content);
      if (!assistantMessage) {
        return reply.code(500).send({ error: 'Failed to add assistant message' });
      }

      return reply.send({
        userMessage,
        assistantMessage,
        model: llmResponse.model,
      });
    } catch (error) {
      console.error('Error processing message:', error);
      
      // Handle LLM-specific errors with proper status codes and messages
      if (isLLMError(error)) {
        return reply.code(error.httpStatus).send(error.toJSON());
      }
      
      return reply.code(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to process message. Please try again.',
      });
    }
  });

  // PATCH /chat/:id - Update chat settings
  fastify.patch<{
    Params: { id: string };
    Body: { provider?: LLMProvider; model?: string };
  }>('/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const { provider, model } = request.body;

      const chat = chatStore.updateChatSettings(id, provider, model);
      if (!chat) {
        return reply.code(404).send({ error: 'Chat not found' });
      }

      return reply.send(chat);
    } catch (error) {
      return reply.code(500).send({
        error: 'Failed to update chat',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // DELETE /chat/:id - Delete a chat
  fastify.delete<{
    Params: { id: string };
  }>('/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const deleted = chatStore.deleteChat(id);
      
      if (!deleted) {
        return reply.code(404).send({ error: 'Chat not found' });
      }

      return reply.code(204).send();
    } catch (error) {
      return reply.code(500).send({
        error: 'Failed to delete chat',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // GET /chat/models/:provider - Get available models for a provider
  fastify.get<{
    Params: { provider: LLMProvider };
  }>('/models/:provider', async (request, reply) => {
    try {
      const { provider } = request.params;
      const models = getAvailableModels(provider);
      return reply.send({ provider, models });
    } catch (error) {
      return reply.code(500).send({
        error: 'Failed to fetch models',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
};

export default chat;
