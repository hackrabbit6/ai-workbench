import type {
  ApiMeta,
  ChatResponse,
  ContentItem,
  SearchResponse,
  SourceType
} from "./types";

export type Citation = {
  id: string;
  title: string;
  excerpt: string;
};

export type DocumentRecord = {
  id: string;
  title: string;
  content: string;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type OllamaModel = {
  name: string;
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
const DEFAULT_OLLAMA_TIMEOUT = 60000;

export async function fetchDocuments() {
  const response = await fetch(`${API_URL}/documents`);
  return (await response.json()) as { documents: DocumentRecord[] };
}

export async function fetchContentItems() {
  const response = await fetch(`${API_URL}/content`);
  if (!response.ok) {
    throw new Error("Failed to load content items");
  }
  return (await response.json()) as { items: ContentItem[] };
}

export async function fetchApiMeta() {
  const response = await fetch(`${API_URL}/meta`);
  return (await response.json()) as ApiMeta;
}

export async function createDocument(payload: {
  title: string;
  content: string;
}) {
  const response = await fetch(`${API_URL}/documents`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to create document");
  }

  return (await response.json()) as DocumentRecord;
}

export async function ingestUrl(url: string, sourceType?: SourceType) {
  const response = await fetch(`${API_URL}/ingest`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ url, source_type: sourceType })
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to ingest URL");
  }

  return (await response.json()) as ContentItem;
}

export async function semanticSearch(query: string, limit?: number) {
  const response = await fetch(`${API_URL}/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query, limit })
  });

  if (!response.ok) {
    throw new Error("Search request failed");
  }

  return (await response.json()) as SearchResponse;
}

export async function sendChat(payload: {
  query: string;
  history: ChatMessage[];
}) {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to send message");
  }

  return (await response.json()) as ChatResponse;
}

export async function testOllamaConnection(serverUrl: string) {
  const url = `${serverUrl.replace(/\/$/, "")}/api/tags`;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      method: "GET",
      signal: controller.signal
    });

    if (!response.ok) {
      return { success: false as const, error: `Server returned ${response.status}`, models: [] };
    }

    const payload = (await response.json()) as {
      models?: OllamaModel[];
    };

    return {
      success: true as const,
      models: payload.models?.map((model) => model.name) ?? []
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    return {
      success: false as const,
      error: error instanceof Error && error.name === "AbortError"
        ? "Connection timed out"
        : message.includes("Failed to fetch") || message.includes("NetworkError")
          ? "Cannot reach Ollama. Check the server URL and CORS."
        : error instanceof Error
          ? message
          : "Cannot reach the server",
      models: []
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function streamOllamaChat(payload: {
  serverUrl: string;
  model: string;
  messages: ChatMessage[];
  onChunk: (chunk: string) => void;
  timeout?: number;
}) {
  const url = `${payload.serverUrl.replace(/\/$/, "")}/api/chat`;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    payload.timeout ?? DEFAULT_OLLAMA_TIMEOUT
  );

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: payload.model || "llama3.2",
        messages: payload.messages,
        stream: true
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `Ollama API error (${response.status})`;

      try {
        const parsed = JSON.parse(errorText) as { error?: string };
        errorMessage = parsed.error ?? errorMessage;
      } catch {
        if (response.status === 404) {
          errorMessage = "Model not found. Check the model name.";
        }
      }

      throw new Error(errorMessage);
    }

    if (!response.body) {
      throw new Error("Browser did not receive a streaming response.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        parseOllamaLine(line, payload.onChunk);
      }
    }

    parseOllamaLine(buffer, payload.onChunk);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timed out. Check Ollama or the model response speed.");
    }

    if (
      error instanceof Error &&
      (error.message.includes("Failed to fetch") || error.message.includes("NetworkError"))
    ) {
      throw new Error("Cannot reach Ollama. Check the server URL and CORS.");
    }

    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function parseOllamaLine(line: string, onChunk: (chunk: string) => void) {
  if (!line.trim().startsWith("{")) return;

  try {
    const parsed = JSON.parse(line) as {
      error?: string;
      message?: { content?: string };
    };

    if (parsed.error) {
      throw new Error(parsed.error);
    }

    if (parsed.message?.content) {
      onChunk(parsed.message.content);
    }
  } catch (error) {
    if (error instanceof Error && !error.message.includes("JSON")) {
      throw error;
    }
  }
}
