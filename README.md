# AI Workbench

> A compact full-stack RAG (Retrieval-Augmented Generation) workbench that shows how to wire
> retrieval, ingestion and chat behind a single Bun + Elysia API and a small React frontend.

- Ingest a **YouTube link** or **article** and the server fetches metadata, summarizes, embeds
  and stores it.
- Search semantically — vector search when Supabase is configured, automatic keyword fallback
  otherwise.
- Chat with an OpenAI-compatible model that quotes your notes, or use the frontend to stream
  directly from a local Ollama server.
- Every layer is **pluggable**: storage (JSON / Supabase pgvector), retrieval (keyword / vector),
  summarization (OpenAI / local TF).

## Stack

| Layer    | Technology                                                 |
| -------- | ---------------------------------------------------------- |
| Runtime  | [Bun](https://bun.sh) 1.3+                                 |
| Backend  | [Elysia](https://elysiajs.com) on Bun, TypeScript          |
| Frontend | React 19 + Vite 6 + TypeScript                             |
| UI kit   | shadcn/ui (Radix primitives + Tailwind CSS, dark zinc)     |
| Storage  | JSON file (default) · Supabase + pgvector (opt-in)         |
| Embeddings | OpenAI `text-embedding-3-small` (1536-d)                 |
| Chat     | OpenAI-compatible API · local Ollama streaming             |
| Routing  | react-router-dom v6                                        |

## Quick start

```bash
# 1. Install everything (root + server + web workspaces)
bun install

# 2. Copy the env file
cp .env.example .env
# (Optional) set OPENAI_API_KEY, STORE_DRIVER=supabase, etc.

# 3. Run both server (3001) and web (5173) concurrently
bun run dev
```

Open <http://localhost:5173>.

The app works **zero-config**: without any environment variables it uses the JSON store, keyword
retrieval and a local fallback answer. Adding credentials gradually upgrades the stack — see
[Configuration](#configuration).

### Useful commands

```bash
bun run dev            # both server + web (concurrently)
bun run dev:server     # Elysia on :3001
bun run dev:web        # Vite on :5173
bun run build          # typecheck + production build of web/
bun run typecheck      # tsc --noEmit for server and web
```

## Project layout

```
ai-workbench/
├── server/                   # Bun + Elysia backend
│   └── src/
│       ├── index.ts          # HTTP routes, CORS, /meta
│       ├── chat.ts           # answer generation (OpenAI + fallback)
│       ├── embedding.ts      # OpenAI text-embedding-3-small
│       ├── types.ts          # shared interfaces
│       ├── store/            # pluggable storage (json / supabase)
│       ├── retrieval/        # pluggable retrieval (keyword / vector)
│       └── ingestion/        # URL -> content card (youtube / article)
├── web/                      # React + Vite frontend
│   └── src/
│       ├── App.tsx           # router shell + sidebar
│       ├── main.tsx          # BrowserRouter entry
│       ├── pages/
│       │   ├── HomePage.tsx  # knowledge base grid + Quick Add
│       │   ├── ChatPage.tsx  # RAG + Ollama workbench
│       │   ├── SearchPage.tsx# semantic search
│       │   └── SettingsPage.tsx # backend capability matrix
│       ├── components/
│       │   ├── ui/           # 10 shadcn primitives
│       │   ├── ContentCard.tsx
│       │   ├── ContentGrid.tsx
│       │   ├── AddModal.tsx
│       │   ├── Sidebar.tsx
│       │   ├── MarkdownMessage.tsx
│       │   └── Panel.tsx
│       ├── lib/
│       │   ├── api.ts        # typed fetch wrappers
│       │   ├── types.ts      # mirrors server/types.ts
│       │   └── utils.ts      # cn() helper
│       ├── index.css         # Tailwind base + shadcn tokens
│       └── styles.css        # legacy workbench styles
├── docs/ARCHITECTURE.md
└── data/documents.json       # gitignored, JSON store seed
```

## API surface

| Method | Path        | Purpose                                              |
| ------ | ----------- | ---------------------------------------------------- |
| GET    | `/health`   | `{ status, documents }`                              |
| GET    | `/meta`     | driver, retrieval mode, embedding flag, CORS origin  |
| GET    | `/documents` | legacy list of documents                            |
| POST   | `/documents` | add a note (title + content)                        |
| GET    | `/content`  | list of full content items (with url/summary/keywords) |
| POST   | `/ingest`   | URL → fetch, summarize, embed, store                 |
| POST   | `/search`   | `{ query, limit? }` → `{ matches, mode }`            |
| POST   | `/chat`     | `{ query, history[] }` → `{ answer, citations, matches, retrieval_mode }` |

## Configuration

All configuration is via environment variables. See `.env.example` for the full list.

| Variable                | Default                   | Effect                                                            |
| ----------------------- | ------------------------- | ----------------------------------------------------------------- |
| `OPENAI_API_KEY`        | (empty)                   | Enables OpenAI chat + embeddings; otherwise local fallback        |
| `OPENAI_BASE_URL`       | `https://api.openai.com/v1` | Any OpenAI-compatible endpoint                                  |
| `OPENAI_MODEL`          | `gpt-4o-mini`             | Chat model                                                        |
| `OPENAI_EMBEDDING_MODEL`| `text-embedding-3-small`  | Embedding model (1536-d, matches Supabase schema)                 |
| `PORT`                  | `3001`                    | HTTP port                                                         |
| `CLIENT_ORIGIN`         | `http://localhost:5173`   | CORS allow-list                                                   |
| `STORE_DRIVER`          | `json`                    | `json` (file) or `supabase` (pgvector)                            |
| `SUPABASE_URL`          | —                         | Required when `STORE_DRIVER=supabase`                             |
| `SUPABASE_ANON_KEY`     | —                         | Optional (for client-side reads)                                  |
| `SUPABASE_SERVICE_ROLE_KEY` | —                     | Required for server-side writes (RLS bypass)                      |

### Supabase setup

The Supabase driver expects one table and one RPC function:

```bash
# Run this SQL in the Supabase SQL editor
docs/supabase.sql
```

The schema uses `vector(1536)`, matching OpenAI `text-embedding-3-small`. If you switch embedding
models, update both `OPENAI_EMBEDDING_MODEL` and the vector dimension in the SQL.

### Ollama notes

The Ollama panel is a browser-to-Ollama demo path, not a backend route. Start Ollama locally and
make sure the browser origin is allowed, then use the Local Model tab:

```bash
OLLAMA_ORIGINS=http://localhost:5173 ollama serve
ollama pull llama3.2
```

### Progression

| Setup                              | What you get                                                    |
| ---------------------------------- | --------------------------------------------------------------- |
| `bun run dev` (no env)             | JSON store, keyword retrieval, fallback answers — fully working |
| `+ OPENAI_API_KEY`                 | OpenAI chat, OpenAI embeddings, smarter summaries               |
| `+ STORE_DRIVER=supabase` (+ keys) | Vector retrieval, semantic search, persisted embeddings         |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the pluggable design (store / retrieval /
ingestion) and how to add a new driver.

## License

MIT
