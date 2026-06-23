# Architecture

This document explains how the pieces fit together and how to extend the workbench with a new
storage driver, retrieval strategy or ingestion source.

## 1. Big picture

```
┌────────────────────────────────────────────────────────────────┐
│                          React + Vite                           │
│                                                                │
│   HomePage  ─┐                       ┌─  ChatPage               │
│   SearchPage ├─  Sidebar / Router ──┤   (RAG tab)              │
│   Settings   ─┘                       └─  (Ollama tab)          │
│                                                                │
│   lib/api.ts ────────────── fetch ─────────────┐               │
└────────────────────────────────────────────────┼────────────────┘
                                                 │
                                                 ▼
┌────────────────────────────────────────────────────────────────┐
│                    Bun + Elysia (server/src)                    │
│                                                                │
│   index.ts       routes (CORS, /health, /meta, /chat, …)        │
│       │                                                        │
│       ├── chat.ts   answerQuestion()                            │
│       │       └── retrieval/topMatches()                        │
│       │                                                        │
│       ├── ingestion/  ingestUrl() ─┐                            │
│       │       ├── youtube.ts       ├── summarize + embed        │
│       │       ├── article.ts       │                            │
│       │       └── summarize.ts ────┘                            │
│       │                                                        │
│       ├── retrieval/                                                │
│       │       ├── keyword.ts (always available)                 │
│       │       ├── vector.ts  (Supabase pgvector)                │
│       │       └── index.ts   vector first → keyword fallback    │
│       │                                                        │
│       ├── store/                                                │
│       │       ├── json.ts    file-backed                        │
│       │       ├── supabase.ts pgvector-backed                   │
│       │       └── index.ts   driver router (STORE_DRIVER env)   │
│       │                                                        │
│       └── embedding.ts   OpenAI text-embedding-3-small          │
└────────────────────────────────────────────────────────────────┘
```

The **frontend never knows which store or retrieval strategy is active** — `/meta` exposes the
runtime configuration, and `/chat` and `/search` transparently return `{ mode: "vector" |
"keyword" }` so the UI can label results correctly.

## 2. Pluggable storage (`server/src/store/`)

All persistence goes through `store/index.ts`, which re-exports a small interface
(`addDocument`, `listDocuments`, `searchVector`, `getDocument`, `driverName`).
The driver is selected at boot from `STORE_DRIVER`:

| Driver     | When to use                                                | How it stores                                     |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------- |
| `json`     | Local demos, no Supabase project yet                       | `data/documents.json`                             |
| `supabase` | Real deployments, vector search required                   | `content_items` table + `match_content_items` RPC |

Run `docs/supabase.sql` in the Supabase SQL editor to create the table, vector index and RPC.

### Adding a new driver

1. Create `server/src/store/<name>.ts` implementing the interface from `json.ts`.
2. Add a branch in `server/src/store/index.ts` that imports it and exports it as `activeStore`.
3. Document the env vars in `.env.example` and `docs/ARCHITECTURE.md`.

`json.ts` is the canonical reference for the interface; `supabase.ts` shows the SQL/RPC contract
required for vector search.

## 3. Pluggable retrieval (`server/src/retrieval/`)

`topMatches(query, limit?)` is the only entry point used by `chat.ts` and `/search`.

- It first asks the embedding + store layer to do a vector search (`vector.ts`).
- If embeddings or the Supabase driver are not available, it falls back to
  `keywordMatches()` — a lightweight scorer that already searches title + summary + keywords.
- The return shape is `{ matches: DocRecord[], mode: "vector" | "keyword" }`.

The `retrieval_mode` is echoed back to the frontend so users can see which path served the
answer.

## 4. Pluggable ingestion (`server/src/ingestion/`)

`ingestUrl(url, sourceType?)` orchestrates:

1. **Source detection** (`types.ts`): `youtube.com` / `youtu.be` → `youtube.ts`, anything else →
   `article.ts`.
2. **Fetch + extract**:
   - `youtube.ts` — `oembed` for title/cover, `timedtext` for the transcript.
   - `article.ts` — raw HTML fetch + `og:*` meta + `<article>/<main>` regex extraction. No
     headless browser, no jsdom dependency.
3. **Summarize + keywordize** (`summarize.ts`): OpenAI JSON-mode by default, local term-frequency
   fallback when no key is set. Always returns `{ title, summary, keywords }`.
4. **Embed** (`embedding.ts`): `text-embedding-3-small` when the key is set; otherwise
   `embedding = null` and the row will only ever be served by the keyword path.
5. **Persist** through the active store.

### Adding a new source

Drop a new file in `ingestion/` with the signature
`async function ingest(url: string): Promise<IngestedContent>`, then add a branch in
`ingestion/index.ts` after the YouTube and article cases. Reuse `summarize.ts` to avoid
re-implementing summary + keywords.

## 5. Frontend structure

The frontend intentionally keeps the new pages on Tailwind + shadcn (dark zinc) while the
`ChatPage` retains the original hand-rolled `styles.css`. Both stylesheets are loaded
side by side in `main.tsx`; the two visual systems don't collide because the new pages scope
everything to their own components.

```
web/src/
├── App.tsx                # Router shell + <Sidebar />
├── main.tsx               # BrowserRouter, double stylesheet import
├── pages/                 # one file per route
├── components/
│   ├── ui/                # 10 shadcn primitives (button, card, dialog, …)
│   ├── ContentCard.tsx    # framer-motion card with badges + keywords
│   ├── ContentGrid.tsx    # grid wrapper with load/error/empty states
│   ├── AddModal.tsx       # Quick Add (calls /ingest)
│   ├── Sidebar.tsx        # NavLink-based navigation
│   ├── MarkdownMessage.tsx# react-markdown + remark-gfm renderer
│   └── Panel.tsx          # legacy layout for the ChatPage workbench
├── lib/
│   ├── api.ts             # fetch wrappers for every endpoint + Ollama streaming
│   ├── types.ts           # mirrors server/src/types.ts
│   └── utils.ts           # cn() helper
├── index.css              # Tailwind base + shadcn tokens
└── styles.css             # legacy workbench styles
```

## 6. Why this design

- **The backend is small enough to read in one sitting.** ~700 lines of TypeScript across 13
  files. No DI container, no decorators, no `app.use(...)` ceremony.
- **Every external service is a driver.** Storage, retrieval, summarization, embedding — all
  selected by an env var at boot, all with a local fallback.
- **The frontend is pages + components, not features.** Each route is a self-contained file in
  `pages/`, and `components/` only holds reusable atoms. No Redux, no Zustand, no context
  providers — `useState` + `fetch` is enough for a workbench of this size.
- **Drop-in demo mode.** `bun install && bun run dev` works with **no** environment variables.
  Every feature can be turned on by adding one line to `.env`.
