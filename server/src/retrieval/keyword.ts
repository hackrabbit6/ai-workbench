import { listDocuments } from "../store";
import type { DocRecord } from "../types";

const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "of",
  "to",
  "for",
  "in",
  "on",
  "with",
  "is",
  "are",
  "that",
  "this",
  "it",
  "be",
  "as",
  "by",
  "how",
  "what",
  "why",
  "can",
  "use"
]);

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .split(/[^a-z0-9\u4e00-\u9fa5]+/u)
    .filter((token) => token && !STOP_WORDS.has(token));
}

function scoreDocument(query: string, doc: DocRecord) {
  const queryTokens = tokenize(query);
  const haystack = `${doc.title} ${doc.content} ${doc.summary ?? ""} ${(doc.keywords ?? []).join(" ")}`;
  const docTokens = new Set(tokenize(haystack));
  return queryTokens.reduce(
    (score, token) => score + (docTokens.has(token) ? 1 : 0),
    0
  );
}

export async function keywordMatches(query: string, limit = 5): Promise<DocRecord[]> {
  const docs = await listDocuments();
  return docs
    .map((doc) => ({ doc, score: scoreDocument(query, doc) }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map((item) => ({ ...item.doc, score: item.score }));
}
