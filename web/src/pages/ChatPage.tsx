import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Panel } from "@/components/Panel";
import { MarkdownMessage } from "@/components/MarkdownMessage";
import {
  createDocument,
  fetchDocuments,
  sendChat,
  streamOllamaChat,
  testOllamaConnection,
  type ChatMessage,
  type Citation,
  type DocumentRecord
} from "@/lib/api";

const defaultOllamaServer =
  import.meta.env.VITE_OLLAMA_SERVER ?? "http://localhost:11434";
const defaultOllamaModel =
  import.meta.env.VITE_OLLAMA_MODEL ?? "llama3.2";

function parseThinking(content: string): { thinking: string | null; answer: string } {
  const thinkingStart = "<think>";
  const thinkingEnd = "</think>";
  const startIdx = content.indexOf(thinkingStart);
  const endIdx = content.indexOf(thinkingEnd);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return {
      thinking: content.slice(startIdx + thinkingStart.length, endIdx).trim(),
      answer: content.slice(0, startIdx).trim() + content.slice(endIdx + thinkingEnd.length).trim()
    };
  }
  return { thinking: null, answer: content };
}

function MessageContent({ content }: { content: string }) {
  const { t } = useTranslation();
  const { thinking, answer } = parseThinking(content);
  const [showThinking, setShowThinking] = useState(false);

  return (
    <>
      {thinking && (
        <div className="thinking-block">
          <button
            className={`thinking-toggle ${showThinking ? "open" : ""}`}
            onClick={() => setShowThinking(!showThinking)}
          >
            <svg viewBox="0 0 12 12" fill="currentColor">
              <path d="M4.5 2L8.5 6L4.5 10" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
            {showThinking ? t("chat.hideReasoning") : t("chat.showReasoning")}
          </button>
          {showThinking && <div className="thinking-content">{thinking}</div>}
        </div>
      )}
      <MarkdownMessage content={answer} />
    </>
  );
}

function LocalModelWorkbench() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: t("chat.localIntro") }
  ]);
  const [input, setInput] = useState("");
  const [serverUrl, setServerUrl] = useState(defaultOllamaServer);
  const [model, setModel] = useState(defaultOllamaModel);
  const [models, setModels] = useState<string[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<
    "idle" | "checking" | "connected" | "error"
  >("idle");
  const [statusText, setStatusText] = useState(t("chat.localNotChecked"));
  const [streaming, setStreaming] = useState(false);
  const localEndRef = useRef<HTMLDivElement | null>(null);

  const localPrompts = [t("prompts.local1"), t("prompts.local2"), t("prompts.local3")];

  useEffect(() => {
    localEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function checkConnection() {
    if (!serverUrl.trim()) {
      setConnectionStatus("idle");
      setStatusText(t("chat.localNeedUrl"));
      return false;
    }

    setConnectionStatus("checking");
    setStatusText(t("chat.localChecking"));
    const result = await testOllamaConnection(serverUrl);

    if (!result.success) {
      setConnectionStatus("error");
      setModels([]);
      setStatusText(result.error);
      return false;
    }

    setConnectionStatus("connected");
    setModels(result.models);
    setStatusText(
      result.models.length > 0
        ? t("chat.localConnected", { count: result.models.length })
        : t("chat.localNoModels")
    );

    if (result.models.length > 0 && !result.models.includes(model)) {
      setModel(result.models[0]);
    }

    return true;
  }

  async function sendLocalMessage(prompt?: string) {
    const content = (prompt ?? input).trim();
    if (!content || streaming) return;

    const connected = connectionStatus === "connected" || (await checkConnection());
    if (!connected) {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: t("chat.localUnreachable") }
      ]);
      return;
    }

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);
    setStatusText(t("chat.localStreaming"));

    try {
      await streamOllamaChat({
        serverUrl,
        model,
        messages: nextMessages,
        onChunk: (chunk) => {
          setMessages((current) => {
            const next = [...current];
            const last = next[next.length - 1];
            next[next.length - 1] = {
              ...last,
              content: last.content + chunk
            };
            return next;
          });
        }
      });
      setStatusText(t("chat.localDone"));
    } catch (error) {
      setMessages((current) => {
        const next = [...current];
        next[next.length - 1] = {
          role: "assistant",
          content:
            error instanceof Error
              ? t("chat.localRequestFailed", { error: error.message })
              : t("chat.localRequestFailed", { error: "" })
        };
        return next;
      });
      setStatusText(error instanceof Error ? error.message : "");
    } finally {
      setStreaming(false);
    }
  }

  function handleLocalKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendLocalMessage();
    }
  }

  return (
    <section className="local-grid">
      <Panel title={t("chat.localPanelTitle")} eyebrow={t("chat.localPanelEyebrow")}>
        <div className="local-toolbar">
          <label>
            <span>{t("chat.localOllamaUrl")}</span>
            <input
              value={serverUrl}
              onChange={(event) => setServerUrl(event.target.value)}
              onBlur={checkConnection}
              placeholder={t("chat.localUrlPlaceholder")}
            />
          </label>
          <label>
            <span>{t("chat.localModel")}</span>
            {models.length > 0 ? (
              <select value={model} onChange={(event) => setModel(event.target.value)}>
                {models.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={model}
                onChange={(event) => setModel(event.target.value)}
                placeholder={t("chat.localModelPlaceholder")}
              />
            )}
          </label>
          <button className="ghost-button" onClick={checkConnection} disabled={streaming}>
            {t("chat.localTest")}
          </button>
        </div>

        <div className={`connection-pill ${connectionStatus}`}>
          <span />
          {statusText}
        </div>

        <div className="prompt-list">
          {localPrompts.map((prompt) => (
            <button
              key={prompt}
              className="ghost-button"
              onClick={() => sendLocalMessage(prompt)}
              disabled={streaming}
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="chat-window local-chat-window">
          {messages.map((message, index) => (
            <article
              key={`${message.role}-${index}`}
              className={`message message-${message.role}`}
            >
              <span>
                {message.role === "assistant" ? t("chat.roleLocalAssistant") : t("chat.roleUser")}
              </span>
              <MessageContent content={message.content || t("chat.generating")} />
            </article>
          ))}
          <div ref={localEndRef} />
        </div>

        <div className="chat-controls">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleLocalKeyDown}
            placeholder={t("chat.localChatPlaceholder")}
          />
          <button
            className="primary-button"
            onClick={() => sendLocalMessage()}
            disabled={streaming}
          >
            {streaming ? t("chat.localSending") : t("chat.localSend")}
          </button>
        </div>
      </Panel>

      <Panel title={t("chat.localSignalsTitle")} eyebrow={t("chat.localSignalsEyebrow")}>
        <ul className="feature-list">
          <li>{t("chat.localSignal1")}</li>
          <li>{t("chat.localSignal2")}</li>
          <li>{t("chat.localSignal3")}</li>
          <li>{t("chat.localSignal4")}</li>
        </ul>
      </Panel>
    </section>
  );
}

function RagWorkbench() {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Ask me anything about MCP, RAG, AI development workflows, or add your own project notes to expand the knowledge base."
    }
  ]);
  const [question, setQuestion] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [docContent, setDocContent] = useState("");
  const [citations, setCitations] = useState<Citation[]>([]);
  const [status, setStatus] = useState(t("chat.statusReady"));
  const [submitting, setSubmitting] = useState(false);

  const starterPrompts = [t("prompts.rag1"), t("prompts.rag2"), t("prompts.rag3")];

  useEffect(() => {
    fetchDocuments().then((payload) => setDocuments(payload.documents));
  }, []);

  async function handleAsk(prompt?: string) {
    const nextQuestion = (prompt ?? question).trim();

    if (!nextQuestion || submitting) {
      return;
    }

    const nextMessages = [...messages, { role: "user" as const, content: nextQuestion }];
    setMessages(nextMessages);
    setQuestion("");
    setSubmitting(true);
    setStatus(t("chat.ragRetrieving"));

    try {
      const result = await sendChat({
        query: nextQuestion,
        history: nextMessages.filter(
          (message) => message.role !== "assistant" || message.content !== ""
        )
      });

      setMessages([
        ...nextMessages,
        { role: "assistant", content: result.answer }
      ]);
      setCitations(result.citations);
      setStatus(
        t("chat.ragMatched", {
          count: result.matches,
          mode: result.retrieval_mode
        })
      );
    } catch (error) {
      setMessages([
        ...nextMessages,
        { role: "assistant", content: t("chat.ragFailed") }
      ]);
      setStatus(error instanceof Error ? error.message : "");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!docTitle.trim() || !docContent.trim()) {
      setStatus(t("chat.kbMissingFields"));
      return;
    }

    try {
      const created = await createDocument({
        title: docTitle.trim(),
        content: docContent.trim()
      });

      setDocuments((current) => [created, ...current]);
      setDocTitle("");
      setDocContent("");
      setStatus(t("chat.kbAdded"));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : t("chat.kbFailed"));
    }
  }

  return (
    <section className="grid">
      <Panel title={t("chat.ragPanelTitle")} eyebrow={t("chat.ragPanelEyebrow")}>
        <div className="prompt-list">
          {starterPrompts.map((prompt) => (
            <button key={prompt} className="ghost-button" onClick={() => handleAsk(prompt)}>
              {prompt}
            </button>
          ))}
        </div>

        <div className="chat-window">
          {messages.map((message, index) => (
            <article
              key={`${message.role}-${index}`}
              className={`message message-${message.role}`}
            >
              <span>
                {message.role === "assistant" ? t("chat.roleAssistant") : t("chat.roleUser")}
              </span>
              <MessageContent content={message.content} />
            </article>
          ))}
        </div>

        <div className="chat-controls">
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={t("chat.ragPlaceholder")}
          />
          <button
            className="primary-button"
            onClick={() => handleAsk()}
            disabled={submitting}
          >
            {submitting ? t("chat.ragSending") : t("chat.ragSend")}
          </button>
        </div>

        <div className="citation-list">
          {citations.map((citation) => (
            <div key={citation.id} className="citation-item">
              <strong>{citation.title}</strong>
              <p>{citation.excerpt}...</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title={t("chat.kbPanelTitle")} eyebrow={t("chat.kbPanelEyebrow")}>
        <form className="document-form" onSubmit={handleAddDocument}>
          <input
            value={docTitle}
            onChange={(event) => setDocTitle(event.target.value)}
            placeholder={t("chat.kbTitlePlaceholder")}
          />
          <textarea
            value={docContent}
            onChange={(event) => setDocContent(event.target.value)}
            placeholder={t("chat.kbContentPlaceholder")}
          />
          <button className="primary-button" type="submit">
            {t("chat.kbAdd")}
          </button>
        </form>

        <div className="document-list">
          {documents.map((doc) => (
            <article key={doc.id} className="document-card">
              <strong>{doc.title}</strong>
              <p>{doc.content}</p>
            </article>
          ))}
        </div>
      </Panel>

      <Panel title={t("chat.highlightsTitle")} eyebrow={t("chat.highlightsEyebrow")}>
        <ul className="feature-list">
          <li>{t("chat.highlight1")}</li>
          <li>{t("chat.highlight2")}</li>
          <li>{t("chat.highlight3")}</li>
          <li>{t("chat.highlight4")}</li>
        </ul>
      </Panel>
    </section>
  );
}

export function ChatPage() {
  const { t } = useTranslation();
  const [activeMode, setActiveMode] = useState<"rag" | "local">("rag");
  const [status, setStatus] = useState(t("chat.statusReady"));

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <h1>{t("chat.heroTitle")}</h1>
          <p className="hero-copy">{t("chat.heroCopy")}</p>
          <div className="mode-tabs" aria-label={t("chat.heroTitle")}>
            <button
              className={activeMode === "rag" ? "active" : ""}
              onClick={() => {
                setActiveMode("rag");
                setStatus(t("chat.statusReady"));
              }}
            >
              {t("chat.modeRag")}
            </button>
            <button
              className={activeMode === "local" ? "active" : ""}
              onClick={() => {
                setActiveMode("local");
                setStatus(t("chat.statusReady"));
              }}
            >
              {t("chat.modeLocal")}
            </button>
          </div>
        </div>
        <div className="hero-card">
          <span>{t("chat.status")}</span>
          <strong>{status}</strong>
          <p>
            {activeMode === "rag" ? t("chat.statusRag") : t("chat.statusLocal")}
          </p>
        </div>
      </section>

      {activeMode === "rag" ? <RagWorkbench /> : <LocalModelWorkbench />}
    </main>
  );
}
