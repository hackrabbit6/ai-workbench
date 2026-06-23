import type { DocRecord } from "../types";
import * as jsonDriver from "./json";
import * as supabaseDriver from "./supabase";

export type StoreDriver = "json" | "supabase";

export interface StoreApi {
  listDocuments(): Promise<DocRecord[]> | DocRecord[];
  getDocument(id: string): Promise<DocRecord | null> | DocRecord | null;
  addDocument(
    input: Pick<DocRecord, "title" | "content"> & Partial<DocRecord>
  ): Promise<DocRecord> | DocRecord;
  searchVector(
    query: string,
    embedding: number[],
    limit?: number
  ): Promise<DocRecord[]>;
  supportsVectorSearch(): boolean;
}

function resolveDriver(): StoreDriver {
  const driver = process.env.STORE_DRIVER?.toLowerCase();
  if (driver === "supabase") {
    if (!process.env.SUPABASE_URL) {
      console.warn(
        "[store] STORE_DRIVER=supabase but SUPABASE_URL missing, falling back to json."
      );
      return "json";
    }
    return "supabase";
  }
  return "json";
}

const activeDriver: StoreDriver = resolveDriver();
const impl: StoreApi = activeDriver === "supabase" ? supabaseDriver : jsonDriver;

export const driverName: StoreDriver = activeDriver;

export async function listDocuments(): Promise<DocRecord[]> {
  return await impl.listDocuments();
}

export async function getDocument(id: string): Promise<DocRecord | null> {
  return await impl.getDocument(id);
}

export async function addDocument(
  input: Pick<DocRecord, "title" | "content"> & Partial<DocRecord>
): Promise<DocRecord> {
  return await impl.addDocument(input);
}

export async function searchVector(
  query: string,
  embedding: number[],
  limit = 5
): Promise<DocRecord[]> {
  return impl.searchVector(query, embedding, limit);
}

export function supportsVectorSearch(): boolean {
  return impl.supportsVectorSearch();
}
