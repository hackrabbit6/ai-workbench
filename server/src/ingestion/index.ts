import { generateEmbedding } from "../embedding";
import { addDocument } from "../store";
import type { DocRecord, IngestResult, SourceType } from "../types";
import { ingestArticle } from "./article";
import { summarize } from "./summarize";
import { detectSourceType, type IngestedContent } from "./types";
import { ingestYoutube } from "./youtube";

export async function ingestUrl(
  url: string,
  hint?: SourceType
): Promise<IngestResult> {
  const sourceType = hint ?? detectSourceType(url);

  let ingested: IngestedContent;
  if (sourceType === "youtube") {
    ingested = await ingestYoutube(url);
  } else {
    ingested = await ingestArticle(url);
  }

  const { summary, keywords } = await summarize(ingested.title, ingested.content);

  const embedding = await generateEmbedding(
    `${ingested.title}\n${summary}\n${keywords.join(" ")}`
  );

  const stored = (await addDocument({
    title: ingested.title,
    content: ingested.content,
    url: ingested.url,
    summary,
    keywords,
    source_type: ingested.source_type,
    cover_image: ingested.cover_image,
    embedding
  })) as DocRecord;

  return {
    id: stored.id,
    title: stored.title,
    summary: stored.summary ?? summary,
    keywords: stored.keywords ?? keywords,
    source_type: stored.source_type ?? ingested.source_type,
    url: stored.url ?? ingested.url,
    cover_image: stored.cover_image ?? ingested.cover_image
  };
}

export { detectSourceType } from "./types";
