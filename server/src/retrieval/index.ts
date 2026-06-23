import type { DocRecord } from "../types";
import { keywordMatches } from "./keyword";
import { isVectorAvailable, vectorMatches } from "./vector";

export type RetrievalMode = "vector" | "keyword";

export interface RetrievalResult {
  matches: DocRecord[];
  mode: RetrievalMode;
}

export async function topMatches(
  query: string,
  limit = 5
): Promise<RetrievalResult> {
  if (isVectorAvailable()) {
    const matches = await vectorMatches(query, limit);
    if (matches.length > 0) {
      return { matches, mode: "vector" };
    }
  }

  const matches = await keywordMatches(query, limit);
  return { matches, mode: "keyword" };
}

export { keywordMatches } from "./keyword";
export { vectorMatches, isVectorAvailable } from "./vector";
