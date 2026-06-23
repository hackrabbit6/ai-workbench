import { topMatches } from "./retrieval";
import type { Citation, DocRecord, Message } from "./types";

function toCitations(matches: DocRecord[]): Citation[] {
  return matches.map((doc) => ({
    id: doc.id,
    title: doc.title,
    excerpt: (doc.summary ?? doc.content).slice(0, 160),
    url: doc.url,
    source_type: doc.source_type
  }));
}

function buildFallbackAnswer(query: string, matches: DocRecord[]) {
  if (matches.length === 0) {
    return {
      answer:
        "I could not find a strong document match yet. Add a note, ingest a YouTube link or article, or ask about RAG, MCP, Bun + Elysia, or local model workflows.",
      citations: []
    };
  }

  const summary = matches
    .map(
      (doc, index) =>
        `${index + 1}. ${doc.title}: ${(doc.summary ?? doc.content).slice(0, 200)}`
    )
    .join("\n");

  return {
    answer: `Based on the indexed knowledge base, the most relevant context for "${query}" is:\n${summary}\n\nA strong product narrative connects this feature to delivery speed, tool orchestration, and clear business value.`,
    citations: toCitations(matches)
  };
}

async function generateAnswer(
  query: string,
  history: Message[],
  matches: DocRecord[]
) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";

  if (!apiKey) {
    return buildFallbackAnswer(query, matches);
  }

  const context = matches
    .map(
      (doc) =>
        `Source [${doc.id}] ${doc.title}${doc.url ? ` (${doc.url})` : ""}\n${
          doc.summary ?? doc.content
        }`
    )
    .join("\n\n");

  const messages: Message[] = [
    {
      role: "system",
      content:
        "You are a pragmatic AI product copilot. Answer briefly, use the provided context when relevant, cite source titles inline like [Title], and say when context is insufficient."
    },
    ...history.slice(-6),
    {
      role: "user",
      content: `Question: ${query}\n\nContext:\n${
        context || "No matching context was found."
      }`
    }
  ];

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4
    })
  });

  if (!response.ok) {
    return buildFallbackAnswer(query, matches);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return {
    answer:
      payload.choices?.[0]?.message?.content ??
      buildFallbackAnswer(query, matches).answer,
    citations: toCitations(matches)
  };
}

export async function answerQuestion(query: string, history: Message[]) {
  const { matches, mode } = await topMatches(query);
  const result = await generateAnswer(query, history, matches);

  return {
    ...result,
    matches: matches.length,
    retrieval_mode: mode
  };
}
