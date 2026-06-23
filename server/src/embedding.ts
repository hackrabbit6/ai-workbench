const EMBEDDING_MODEL =
  process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";

export function isEmbeddingAvailable(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function generateEmbedding(
  input: string
): Promise<number[] | null> {
  if (!isEmbeddingAvailable()) return null;

  const apiKey = process.env.OPENAI_API_KEY!;
  const baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";

  try {
    const response = await fetch(`${baseUrl}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: input.slice(0, 8000)
      })
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(
        `[embedding] failed (${response.status}):`,
        text.slice(0, 300)
      );
      return null;
    }

    const payload = (await response.json()) as {
      data?: Array<{ embedding?: number[] }>;
    };

    return payload.data?.[0]?.embedding ?? null;
  } catch (error) {
    console.error("[embedding] exception:", error);
    return null;
  }
}

export async function generateEmbeddings(
  inputs: string[]
): Promise<Array<number[] | null>> {
  return Promise.all(inputs.map((input) => generateEmbedding(input)));
}
