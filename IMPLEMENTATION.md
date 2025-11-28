# LLM Chat Application - Implementation Guide

## Overview

This is a full-stack LLM-powered chat application with:
- **Backend**: Fastify-based API with pluggable LLM adapters
- **Frontend**: React with TypeScript, shadcn/ui components, and React Query
- **Features**: Multi-chat support, model switching, project plan inline previews

## Architecture Highlights

### Backend

#### 1. LLM Adapter Pattern (Dependency Inversion)
Located in `server/src/services/llm/`

```typescript
// Factory pattern for easy LLM swapping
const llmService = getLLMService('openai'); // or 'anthropic', 'gemini'
const response = await llmService.sendMessage(messages);
```

**Files:**
- `types.ts` - Interface definitions
- `factory.ts` - Provider factory
- `openai.ts` - OpenAI implementation
- `anthropic.ts` - Placeholder for Anthropic
- `gemini.ts` - Placeholder for Gemini

To add a new LLM provider:
1. Implement the `LLMService` interface
2. Add to factory switch statement
3. Update `getAvailableModels()` with supported models

#### 2. Defensive JSON Parsing
Located in `server/src/utils/jsonParser.ts`

Handles LLM responses that may be:
- Valid JSON
- JSON wrapped in markdown code blocks
- Malformed JSON

```typescript
const parsed = safeJsonParse(llmResponse); // Returns null if parsing fails
```

#### 3. In-Memory Chat Storage
Located in `server/src/domain/chat-store.ts`

Singleton pattern for managing chats and messages. Production-ready for replacement with database.

### Frontend (Modern React Patterns)

#### 1. React Query Integration
Located in `web/src/data/queries/chat.ts`

All backend communication uses React Query hooks:
- `useChats()` - List all chats
- `useChat(id)` - Get specific chat
- `useCreateChat()` - Create new chat
- `useSendMessage()` - Send message to LLM

#### 2. Zod Schema Validation
Located in `web/src/schemas/projectPlan.ts`

Runtime validation of LLM responses before rendering:

```typescript
const result = ProjectPlanSchema.safeParse(data);
if (result.success) {
  // Render project plan UI
} else {
  // Fallback to code block
}
```

#### 3. Content Parsing
Located in `web/src/lib/json-parser.ts`

Extracts JSON blocks from markdown-formatted text, enabling inline previews.

## Setup Instructions

### Prerequisites
- Node.js 18+
- OpenAI API key (for default setup)

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Add your OpenAI API key to `.env`:
```
OPENAI_API_KEY=sk-...
```

5. Start the server:
```bash
npm start
```

Server runs on `http://localhost:8008`

### Frontend Setup

1. Navigate to web directory:
```bash
cd web
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Frontend runs on `http://localhost:3000`

## Features Implemented

### ✅ Core Requirements

1. **LLM Chat Integration**
   - Messages sent to backend and processed by OpenAI
   - Streaming responses displayed in real-time
   - Loading indicators during processing

2. **Multi-Chat Support**
   - Create new chats with "New Chat" button
   - Switch between existing chats in sidebar
   - Chats persist in memory during session

3. **Chat Persistence**
   - Selected chat ID saved to localStorage
   - Restored on page reload
   - All chat history available after reload

4. **Project Plan Inline Preview**
   - Detects project plan JSON in LLM responses
   - Renders expandable/collapsible UI
   - Can appear anywhere in message (beginning, middle, end)
   - Uses shadcn/ui components for consistent styling

5. **Error Handling**
   - Graceful error messages
   - Failed JSON parsing doesn't crash app
   - Network errors handled with user feedback

### ✅ Bonus Features

**AI Model Selector**
- Visual selector in chat window
- Switch between providers (OpenAI, Anthropic, Google)
- Switch between models within each provider
- Settings persist per chat

## API Endpoints

### Chats
- `GET /chat` - List all chats
- `POST /chat` - Create new chat
- `GET /chat/:id` - Get chat with messages
- `PATCH /chat/:id` - Update chat settings
- `DELETE /chat/:id` - Delete chat

### Messages
- `POST /chat/:id/message` - Send message and get LLM response

### Models
- `GET /chat/models/:provider` - Get available models for provider

## Project Structure

```
server/
├── src/
│   ├── services/llm/       # LLM adapter pattern
│   ├── domain/             # Business logic & storage
│   ├── routes/chat/        # API endpoints
│   └── utils/              # Utilities (JSON parser)

web/
├── src/
│   ├── components/         # React components
│   │   ├── ui/            # shadcn/ui components
│   │   ├── message.tsx
│   │   ├── message-content.tsx
│   │   ├── project-plan-preview.tsx
│   │   └── model-selector.tsx
│   ├── data/
│   │   └── queries/       # React Query hooks
│   ├── schemas/           # Zod validation schemas
│   ├── lib/               # Utilities
│   └── pages/             # Route pages
```

## How to Test Project Plans

Send a message like:
> "Create a project plan for implementing a new feature"

The LLM will respond with a structured project plan that renders as an interactive UI with expandable sections.

## Switching LLM Providers

### Current: OpenAI (Implemented)
No changes needed, works out of the box.

### To Add Anthropic:
1. Install SDK: `npm install @anthropic-ai/sdk`
2. Implement `server/src/services/llm/anthropic.ts`
3. Add API key to `.env`: `ANTHROPIC_API_KEY=...`

### To Add Google Gemini:
1. Install SDK: `npm install @google/generative-ai`
2. Implement `server/src/services/llm/gemini.ts`
3. Add API key to `.env`: `GOOGLE_API_KEY=...`

## Technical Decisions

### Why This Architecture?

1. **Adapter Pattern**: Makes swapping LLMs trivial - change one line in factory
2. **Zod Validation**: Prevents white screen crashes from malformed LLM responses
3. **React Query**: Automatic caching, deduplication, and background refetching
4. **localStorage**: Simple persistence without database dependency
5. **Component Composition**: Small, reusable components following SOLID principles

### Production Considerations

For production deployment:
- [ ] Replace in-memory storage with database (PostgreSQL, MongoDB)
- [ ] Add user authentication and authorization
- [ ] Implement rate limiting on API endpoints
- [ ] Add logging and monitoring
- [ ] Enable HTTPS
- [ ] Add comprehensive error tracking (Sentry, etc.)
- [ ] Implement message pagination for large chats (to enhance browser performance)
- [ ] Inetgrate context retrieval (RAG)
- [ ] Implement message summarization (to lower token cost)
- [ ] Add WebSocket support for real-time streaming

## Troubleshooting

### "Chat not found" errors
- Chats are stored in memory - restart clears all data
- Create a new chat to continue

### Frontend doesn't connect to backend
- Verify backend is running on port 8008
- Check `web/src/data/client.ts` baseURL matches server port

## License

MIT
