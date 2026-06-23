import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { answerQuestion } from "./chat";
import { isEmbeddingAvailable } from "./embedding";
import { ingestUrl } from "./ingestion";
import { isVectorAvailable, topMatches } from "./retrieval";
import { addDocument, driverName, listDocuments } from "./store";
import type { ChatRequest, IngestRequest, Message, SearchRequest } from "./types";

const port = Number(process.env.PORT ?? 3001);
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

const app = new Elysia()
  .use(
    cors({
      origin: clientOrigin
    })
  )
  .get("/health", async () => ({
    status: "ok",
    documents: (await listDocuments()).length
  }))
  .get("/meta", () => ({
    name: "AI Workbench API",
    version: "0.2.0",
    chat_mode: process.env.OPENAI_API_KEY ? "openai-compatible" : "local-fallback",
    store_driver: driverName,
    retrieval_mode: isVectorAvailable() ? "vector" : "keyword",
    embedding_enabled: isEmbeddingAvailable(),
    clientOrigin
  }))
  .get("/documents", async () => ({
    documents: await listDocuments()
  }))
  .post("/documents", async ({ body }) => {
    const next = body as { id?: string; title?: string; content?: string };

    if (!next.title || !next.content) {
      return new Response("title and content are required", { status: 400 });
    }

    return await addDocument({
      id: next.id,
      title: next.title,
      content: next.content,
      source_type: "note"
    });
  })
  .get("/content", async () => ({
    items: await listDocuments()
  }))
  .post("/ingest", async ({ body }) => {
    const request = body as IngestRequest;
    if (!request.url?.trim()) {
      return new Response("url is required", { status: 400 });
    }

    try {
      const result = await ingestUrl(request.url.trim(), request.source_type);
      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to ingest URL";
      return new Response(message, { status: 422 });
    }
  })
  .post("/search", async ({ body }) => {
    const request = body as SearchRequest;
    if (!request.query?.trim()) {
      return new Response("query is required", { status: 400 });
    }

    const result = await topMatches(request.query.trim(), request.limit ?? 10);
    return result;
  })
  .post("/chat", async ({ body }) => {
    const request = body as ChatRequest;

    if (!request.query?.trim()) {
      return new Response("query is required", { status: 400 });
    }

    const history: Message[] =
      request.history?.map((item) => ({
        role: item.role,
        content: item.content
      })) ?? [];

    return await answerQuestion(request.query, history);
  })
  .listen(port);

console.log(
  `AI Workbench API running at ${app.server?.hostname}:${app.server?.port}`
);
console.log(
  `  store=${driverName}  retrieval=${isVectorAvailable() ? "vector" : "keyword"}  chat=${
    process.env.OPENAI_API_KEY ? "openai" : "fallback"
  }`
);
