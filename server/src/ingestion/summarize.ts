export interface Summary {
  summary: string;
  keywords: string[];
}

function buildLocalSummary(content: string): Summary {
  const sentences = content
    .replace(/\s+/g, " ")
    .split(/(?<=[。！？!?.])\s+/)
    .filter((s) => s.length > 10)
    .slice(0, 3);

  const summary = sentences.join(" ").slice(0, 400);

  const words = content
    .toLowerCase()
    .split(/[^a-z0-9\u4e00-\u9fa5]+/u)
    .filter((w) => w.length > 3);

  const frequency = new Map<string, number>();
  for (const word of words) {
    frequency.set(word, (frequency.get(word) ?? 0) + 1);
  }

  const keywords = Array.from(frequency.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);

  return { summary, keywords };
}

export async function summarize(
  title: string,
  content: string
): Promise<Summary> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return buildLocalSummary(content);
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You write concise content cards. Respond in JSON with keys 'summary' (2-3 sentences) and 'keywords' (array of 3-5 short tags). Use the same language as the input."
          },
          {
            role: "user",
            content: `Title: ${title}\n\nContent:\n${content.slice(0, 6000)}`
          }
        ]
      })
    });

    if (!response.ok) {
      console.warn(`[summarize] OpenAI error ${response.status}, falling back.`);
      return buildLocalSummary(content);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const raw = payload.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as {
      summary?: string;
      keywords?: string[];
    };

    return {
      summary: parsed.summary ?? buildLocalSummary(content).summary,
      keywords: Array.isArray(parsed.keywords)
        ? parsed.keywords.slice(0, 5).map(String)
        : buildLocalSummary(content).keywords
    };
  } catch (error) {
    console.warn("[summarize] exception, falling back:", error);
    return buildLocalSummary(content);
  }
}
