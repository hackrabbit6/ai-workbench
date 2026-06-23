import type { IngestedContent } from "./types";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTitle(html: string, fallback: string): string {
  const ogMatch = html.match(
    /<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i
  );
  if (ogMatch) return ogMatch[1].trim();

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) return stripTags(titleMatch[1]).slice(0, 200);

  return fallback;
}

function extractCover(html: string): string | null {
  const og = html.match(
    /<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i
  );
  if (og) return og[1].trim();

  const twitter = html.match(
    /<meta\s+name=["']twitter:image["']\s+content=["']([^"']+)["']/i
  );
  return twitter?.[1].trim() ?? null;
}

function extractMain(html: string): string {
  const articleMatch = html.match(/<article[\s\S]*?<\/article>/i);
  if (articleMatch) {
    const text = stripTags(articleMatch[0]);
    if (text.length > 300) return text;
  }

  const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
  if (mainMatch) {
    const text = stripTags(mainMatch[0]);
    if (text.length > 300) return text;
  }

  return stripTags(html);
}

export async function ingestArticle(url: string): Promise<IngestedContent> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml"
      },
      redirect: "follow"
    });
  } catch (error) {
    throw new Error(
      `Failed to fetch article: ${error instanceof Error ? error.message : "network error"}`
    );
  }

  if (!response.ok) {
    throw new Error(`Article fetch failed with status ${response.status}`);
  }

  const html = await response.text();
  const title = extractTitle(html, url);
  const cover = extractCover(html);
  const content = extractMain(html).slice(0, 20000);

  if (!content || content.length < 100) {
    throw new Error("Article content too short or could not be extracted.");
  }

  return {
    title,
    content,
    url,
    source_type: "article",
    cover_image: cover
  };
}
