import type { SourceType } from "../types";

export interface IngestedContent {
  title: string;
  content: string;
  url: string;
  source_type: SourceType;
  cover_image: string | null;
}

export function detectSourceType(url: string): SourceType {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      return "youtube";
    }
    return "article";
  } catch {
    return "other";
  }
}
