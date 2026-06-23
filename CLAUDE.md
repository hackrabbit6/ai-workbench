# CLAUDE.md

This file gives AI coding agents a compact map of the current repository. Keep it aligned with
README.md and docs/ARCHITECTURE.md.

## Project Overview

AI Workbench is a full-stack AI portfolio project. It demonstrates URL ingestion, local knowledge
storage, retrieval-based chat, optional vector search, and browser-side Ollama streaming.

The default path is zero-config: JSON storage, keyword retrieval, and local fallback answers. Adding
`OPENAI_API_KEY` enables OpenAI-compatible chat, summarization, and embeddings. Adding
`STORE_DRIVER=supabase` plus Supabase credentials enables pgvector retrieval.

## Common Commands

```bash
bun install
bun run dev          # server on :3001 and web on :5173
bun run dev:server   # backend only
bun run dev:web      # frontend only
bun run typecheck
bun run build
```

## Architecture

Backend (`server/src/`):

- `index.ts` wires Elysia routes, CORS, `/meta`, `/ingest`, `/search`, and `/chat`.
- `ingestion/` turns YouTube or article URLs into content cards.
- `store/` selects JSON or Supabase at boot.
- `retrieval/` tries vector search first, then keyword fallback.
- `chat.ts` builds RAG answers with OpenAI-compatible chat or a local fallback.
- `embedding.ts` creates OpenAI embeddings when `OPENAI_API_KEY` is present.

Frontend (`web/src/`):

- `App.tsx` defines the router shell.
- `pages/HomePage.tsx` shows the indexed content grid and Quick Add.
- `pages/SearchPage.tsx` calls `/search` and labels keyword/vector retrieval.
- `pages/ChatPage.tsx` has two modes: RAG chat through the backend, and browser-side Ollama streaming.
- `pages/SettingsPage.tsx` displays the runtime capability matrix from `/meta`.
- `components/ui/` holds the shadcn-style primitives.
- `i18n/` contains English and Chinese UI copy.

## Important Contracts

- Supabase setup lives in `docs/supabase.sql`.
- `data/documents.json` is local user data and is gitignored.
- The Ollama tab connects directly from the browser to `VITE_OLLAMA_SERVER`; it is not proxied by the backend.
- Search results may include `score`: keyword search returns token-match counts, vector search returns similarity.

## Before Publishing

Run `bun run typecheck` and `bun run build`. Then capture screenshots for README and verify the app
with no `.env`, with `OPENAI_API_KEY`, and optionally with Supabase.
