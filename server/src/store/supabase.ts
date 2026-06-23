import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { DocRecord, SourceType } from "../types";

type ContentItemRow = {
  id: string;
  title: string;
  content: string | null;
  url: string;
  summary: string;
  keywords: string[];
  cover_image: string | null;
  source_type: SourceType;
  embedding: number[] | null;
  created_at: string;
  updated_at: string;
};

type MatchRow = Omit<ContentItemRow, "content" | "embedding" | "updated_at"> & {
  similarity: number;
};

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase driver selected but SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) is missing."
    );
  }

  client = createClient(url, key, {
    auth: { persistSession: false }
  });

  return client;
}

function rowToRecord(row: ContentItemRow | MatchRow): DocRecord {
  return {
    id: row.id,
    title: row.title,
    content: "content" in row && row.content ? row.content : row.summary,
    url: row.url,
    summary: row.summary,
    keywords: row.keywords ?? [],
    source_type: row.source_type,
    cover_image: row.cover_image,
    embedding: "embedding" in row ? row.embedding : null,
    created_at: row.created_at,
    score: "similarity" in row ? row.similarity : undefined
  };
}

export async function listDocuments(): Promise<DocRecord[]> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[supabase] listDocuments failed:", error.message);
    return [];
  }

  return (data as ContentItemRow[]).map(rowToRecord);
}

export async function getDocument(id: string): Promise<DocRecord | null> {
  const supabase = getClient();
  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return rowToRecord(data as ContentItemRow);
}

export async function addDocument(
  input: Pick<DocRecord, "title" | "content"> & Partial<DocRecord>
): Promise<DocRecord> {
  const supabase = getClient();

  const payload = {
    title: input.title,
    content: input.content,
    url: input.url ?? `local://${input.id ?? Date.now()}`,
    summary: input.summary ?? input.content.slice(0, 200),
    keywords: input.keywords ?? [],
    cover_image: input.cover_image ?? null,
    source_type: input.source_type ?? ("note" as SourceType),
    embedding: input.embedding ?? null
  };

  const { data, error } = await supabase
    .from("content_items")
    .insert(payload)
    .select()
    .single();

  if (error || !data) {
    throw new Error(`[supabase] addDocument failed: ${error?.message}`);
  }

  return rowToRecord(data as ContentItemRow);
}

export async function searchVector(
  _query: string,
  embedding: number[],
  limit = 5
): Promise<DocRecord[]> {
  const supabase = getClient();
  const { data, error } = await supabase.rpc("match_content_items", {
    query_embedding: embedding,
    match_threshold: 0.5,
    match_count: limit
  });

  if (error) {
    console.error("[supabase] searchVector failed:", error.message);
    return [];
  }

  return (data as MatchRow[]).map(rowToRecord);
}

export function supportsVectorSearch(): boolean {
  return true;
}
