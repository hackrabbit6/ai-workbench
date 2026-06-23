import { searchVector, supportsVectorSearch } from "../store";
import { generateEmbedding, isEmbeddingAvailable } from "../embedding";
import type { DocRecord } from "../types";

export async function vectorMatches(
  query: string,
  limit = 5
): Promise<DocRecord[]> {
  if (!supportsVectorSearch() || !isEmbeddingAvailable()) {
    return [];
  }

  const embedding = await generateEmbedding(query);
  if (!embedding) return [];

  return searchVector(query, embedding, limit);
}

export function isVectorAvailable(): boolean {
  return supportsVectorSearch() && isEmbeddingAvailable();
}
