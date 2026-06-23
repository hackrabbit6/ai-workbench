import initialDocuments from "../../../data/documents.json";
import type { DocRecord } from "../types";

const DATA_PATH = new URL("../../../data/documents.json", import.meta.url);

const documents: DocRecord[] = (initialDocuments as DocRecord[]).map((doc) => ({
  ...doc,
  source_type: doc.source_type ?? "note",
  created_at: doc.created_at ?? new Date().toISOString()
}));

export function listDocuments(): DocRecord[] {
  return documents;
}

export function getDocument(id: string): DocRecord | null {
  return documents.find((doc) => doc.id === id) ?? null;
}

export function addDocument(
  input: Pick<DocRecord, "title" | "content"> & Partial<DocRecord>
): DocRecord {
  const record: DocRecord = {
    id: input.id ?? `doc-${Date.now()}`,
    title: input.title,
    content: input.content,
    url: input.url,
    summary: input.summary,
    keywords: input.keywords ?? [],
    source_type: input.source_type ?? "note",
    cover_image: input.cover_image ?? null,
    embedding: input.embedding ?? null,
    created_at: input.created_at ?? new Date().toISOString()
  };

  documents.unshift(record);
  void persistDocuments();

  return record;
}

export async function searchVector(
  _query: string,
  _embedding: number[],
  _limit = 5
): Promise<DocRecord[]> {
  // JSON driver does not support vector search natively.
  // The router will fall back to keyword retrieval for this driver.
  return [];
}

export function supportsVectorSearch(): boolean {
  return false;
}

async function persistDocuments() {
  await Bun.write(DATA_PATH, `${JSON.stringify(documents, null, 2)}\n`);
}
