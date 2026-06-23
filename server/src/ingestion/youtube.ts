import type { IngestedContent } from "./types";

const YOUTUBE_OEMBED = "https://www.youtube.com/oembed";

function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1) || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return v;
      const pathMatch = parsed.pathname.match(/\/(embed|shorts)\/([\w-]+)/);
      if (pathMatch) return pathMatch[2];
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchMetadata(
  url: string
): Promise<{ title: string; thumbnail: string | null }> {
  try {
    const oembedUrl = `${YOUTUBE_OEMBED}?url=${encodeURIComponent(url)}&format=json`;
    const response = await fetch(oembedUrl);
    if (!response.ok) {
      return { title: "YouTube video", thumbnail: null };
    }
    const payload = (await response.json()) as {
      title?: string;
      thumbnail_url?: string;
    };
    return {
      title: payload.title ?? "YouTube video",
      thumbnail: payload.thumbnail_url ?? null
    };
  } catch {
    return { title: "YouTube video", thumbnail: null };
  }
}

async function fetchTranscript(videoId: string): Promise<string> {
  // Attempt to fetch the official auto-generated transcript via the timedtext
  // endpoint. This is best-effort and may return empty for videos without
  // captions; ingestion falls back to metadata-only in that case.
  const langs = ["en", "zh-CN", "zh", "zh-Hans", "auto"];
  for (const lang of langs) {
    try {
      const url = `https://www.youtube.com/api/timedtext?v=${videoId}&lang=${lang}`;
      const response = await fetch(url);
      if (!response.ok) continue;
      const xml = await response.text();
      if (!xml.includes("<text")) continue;
      const text = xml
        .replace(/<[^>]+>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\s+/g, " ")
        .trim();
      if (text.length > 0) return text;
    } catch {
      continue;
    }
  }
  return "";
}

export async function ingestYoutube(url: string): Promise<IngestedContent> {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }

  const [metadata, transcript] = await Promise.all([
    fetchMetadata(url),
    fetchTranscript(videoId)
  ]);

  const content =
    transcript ||
    `Video: ${metadata.title}\nSource: ${url}\n(No transcript was available; only metadata is indexed.)`;

  return {
    title: metadata.title,
    content,
    url,
    source_type: "youtube",
    cover_image: metadata.thumbnail
  };
}
