export type SourceType = "youtube" | "article" | "note" | "other";

export type DocRecord = {
  id: string;
  title: string;
  content: string;
  url?: string;
  summary?: string;
  keywords?: string[];
  source_type?: SourceType;
  cover_image?: string | null;
  embedding?: number[] | null;
  created_at?: string;
  score?: number;
};

export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatRequest = {
  query: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
};

export type Citation = {
  id: string;
  title: string;
  excerpt: string;
  url?: string;
  source_type?: SourceType;
};

export type IngestRequest = {
  url: string;
  source_type?: SourceType;
};

export type IngestResult = {
  id: string;
  title: string;
  summary: string;
  keywords: string[];
  source_type: SourceType;
  url: string;
  cover_image: string | null;
};

export type SearchRequest = {
  query: string;
  limit?: number;
};

export type SearchResult = {
  matches: DocRecord[];
  mode: "vector" | "keyword";
};
