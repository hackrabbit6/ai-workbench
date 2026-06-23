export type SourceType = "youtube" | "article" | "note" | "other";

export interface ContentItem {
  id: string;
  title: string;
  content: string;
  url?: string;
  summary?: string;
  keywords?: string[];
  cover_image?: string | null;
  source_type: SourceType;
  created_at: string;
}

export interface AddContentData {
  url: string;
  source_type?: SourceType;
}

export interface Citation {
  id: string;
  title: string;
  excerpt: string;
  url?: string;
  source_type?: SourceType;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
  matches: number;
  retrieval_mode: "vector" | "keyword";
}

export interface SearchResult {
  id: string;
  title: string;
  content: string;
  url?: string;
  source_type: SourceType;
  summary?: string;
  keywords?: string[];
  score?: number;
}

export interface SearchResponse {
  matches: SearchResult[];
  mode: "vector" | "keyword";
}

export interface ApiMeta {
  name: string;
  version: string;
  chat_mode: string;
  store_driver: string;
  retrieval_mode: string;
  embedding_enabled: boolean;
  clientOrigin: string;
}
