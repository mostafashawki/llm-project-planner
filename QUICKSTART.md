# Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Setup (5 minutes)

### 1. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies (if not already done)
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here

# Start the server (runs on port 8008)
npm start
```

### 2. Frontend Setup

In a new terminal:

```bash
# Navigate to web directory
cd web

# Install dependencies (if not already done)
npm install

# Start the development server (runs on port 3000)
npm start
```

### 3. Open Your Browser

Visit `http://localhost:3000`

## First Steps

1. Click **"New Chat"** to create your first chat
2. Type a message and hit Send
3. Try asking: _"Create a project plan for building a mobile app"_
4. Watch the interactive project plan render inline!

## Features to Try

- **Multiple Chats**: Create multiple conversations and switch between them
- **Model Switching**: Use the dropdown at the top to switch between GPT models
- **Project Plans**: Ask for a "project plan" to see the inline preview feature
- **Persistence**: Reload the page - your chat history is preserved!

## Troubleshooting

**Backend won't start?**
- Make sure you've set `OPENAI_API_KEY` in `server/.env`
- Check that port 8008 isn't already in use

**Frontend won't connect?**
- Ensure backend is running on port 8008
- Check browser console for errors

**"Failed to get response from OpenAI"?**
- Verify your API key is correct
- Check you have credits in your OpenAI account

## What's Implemented

✅ LLM-powered chat with OpenAI  
✅ Multi-chat support with sidebar navigation  
✅ Chat history persistence (localStorage)  
✅ Interactive project plan previews  
✅ Model selector (switch between GPT models)  
✅ Loading states and error handling  
✅ Expandable/collapsible UI components  

## Architecture

- **Backend**: Fastify + TypeScript + OpenAI SDK
- **Frontend**: React + TypeScript + React Query + shadcn/ui
- **Storage**: In-memory (easily replaceable with database)
- **LLM Pattern**: Pluggable adapter pattern (easy to swap providers)

See `IMPLEMENTATION.md` for detailed technical documentation.
