const en = {
  common: {
    appName: "AI Workbench",
    loading: "Loading...",
    retry: "Retry",
    cancel: "Cancel",
    add: "Add",
    open: "Open",
    back: "Back",
    error: "Error"
  },
  sidebar: {
    brandName: "AI Workbench",
    home: "All Content",
    search: "Search",
    settings: "Settings",
    quickAdd: "Quick Add",
    navigation: "Navigation",
    navDescription: "Pick a page to browse",
    language: "Language"
  },
  home: {
    title: "Your Knowledge Base",
    loadingSubtitle: "Loading your notes, articles, and saved videos...",
    itemsIndexed: "{{count}} item indexed",
    itemsIndexed_plural: "{{count}} items indexed",
    description:
      "Ingest a YouTube link or article, write a quick note, or search what you already have. Everything feeds the chat assistant on the next tab.",
    openSearch: "Search",
    openChat: "Open chat",
    openSettings: "API status",
    loadingGrid: "Loading knowledge base...",
    emptyTitle: "No content yet.",
    emptyDescription: "Use Quick Add to ingest a YouTube link or article, or add a note.",
    cannotReachApi: "Could not reach the API",
    capQuickAddTitle: "Quick Add",
    capQuickAddDesc:
      "Paste a YouTube or article link. The server fetches metadata, summarizes, embeds, and stores it.",
    capSearchTitle: "Semantic search",
    capSearchDesc:
      "Vector search when Supabase is configured, otherwise a transparent keyword fallback.",
    capChatTitle: "Dual chat",
    capChatDesc:
      "Retrieval Q&A with OpenAI on one side, raw Ollama streaming on the other."
  },
  search: {
    eyebrow: "Semantic Search",
    title: "Find anything in your second brain",
    description:
      "Type naturally — the API will try vector search first and fall back to keyword scoring.",
    placeholder: "Search notes, articles, transcripts...",
    button: "Search",
    searching: "Searching...",
    idleLabel: "Idle",
    resultsFor: "Showing results for \"{{query}}\"",
    noMatches: "No matches for \"{{query}}\".",
    noMatchesHint: "Try different keywords, or ingest more content from the home page.",
    idleHint: "Start typing to search your knowledge base.",
    score: "score {{value}}",
    retrieval: "retrieval",
    backToAll: "Back to all content"
  },
  settings: {
    eyebrow: "Backend Status",
    title: "Workbench API",
    description:
      "Runtime configuration of the server, derived from environment variables and feature flags.",
    storage: "Storage",
    retrieval: "Retrieval",
    chat: "Chat",
    storageJson: "File-backed JSON store",
    storageSupabase: "pgvector in Supabase",
    retrievalVector: "pgvector similarity",
    retrievalKeyword: "Keyword scoring",
    chatOpenai: "Using OpenAI",
    chatFallback: "Using local fallback",
    matrixTitle: "Capability matrix",
    matrixVectorSearch: "Vector search",
    matrixVectorReady: "ready",
    matrixVectorNeedsKey: "needs OPENAI_API_KEY",
    matrixVectorNeedsSupabase: "needs Supabase",
    matrixEmbeddings: "OpenAI embeddings",
    matrixEnabled: "enabled",
    matrixDisabled: "disabled",
    matrixOpenaiChat: "OpenAI chat",
    matrixLocalFallback: "local fallback",
    matrixIngest: "URL ingestion",
    metaTitle: "Server metadata",
    metaName: "API name",
    metaNameDesc: "Server identifier",
    metaVersion: "Version",
    metaVersionDesc: "API version",
    metaChat: "Chat mode",
    metaChatDesc: "openai-compatible when key is set, local-fallback otherwise",
    metaStore: "Store driver",
    metaStoreDesc: "json (file) or supabase (pgvector)",
    metaRetrieval: "Retrieval mode",
    metaRetrievalDesc: "vector or keyword fallback",
    metaEmbedding: "Embeddings",
    metaEmbeddingDesc: "OpenAI embeddings wired in",
    metaCORS: "CORS origin",
    metaCORSDesc: "Allowed frontend origin",
    howToTitle: "How to upgrade",
    howToStep1:
      "Set OPENAI_API_KEY in .env to enable chat + embeddings.",
    howToStep2:
      "Set STORE_DRIVER=supabase, fill in SUPABASE_URL + service role key, and run docs/supabase.sql to enable vector search.",
    howToStep3:
      "With both, retrieval will automatically use vector search and fall back to keyword if embeddings are missing.",
    cannotReach: "Cannot reach the API"
  },
  chat: {
    heroTitle: "AI Workbench",
    heroCopy:
      "A compact full-stack app that shows off AI-assisted development: a notes index, retrieval-based chat that can switch from local answers to OpenAI-compatible models, and a direct connection to Ollama for local model chat.",
    modeRag: "Retrieval Q&A",
    modeLocal: "Local Model",
    status: "Status",
    statusRag: "Retrieval Q&A showcases the RAG product side.",
    statusLocal: "Local Model mode showcases Ollama streaming.",
    statusReady: "Ready",
    ragPanelTitle: "AI Assistant",
    ragPanelEyebrow: "Retrieval Q&A",
    ragPlaceholder:
      "Ask about MCP, skills, RAG, AI workflows, Bun + Elysia...",
    ragSend: "Send",
    ragSending: "Working...",
    ragRetrieving: "Retrieving relevant context...",
    ragMatched: "Matched {{count}} document(s) via {{mode}} retrieval.",
    ragFailed:
      "Request failed. Check that the API is running on port 3001.",
    ragStatus: "Status",
    kbPanelTitle: "Knowledge Base",
    kbPanelEyebrow: "Local Notes",
    kbTitlePlaceholder: "Document title",
    kbContentPlaceholder:
      "Paste a project summary, architecture note, or interview story",
    kbAdd: "Add document",
    kbMissingFields: "Please fill in both title and content.",
    kbAdded: "Document added to the local knowledge base.",
    kbFailed: "Failed to save document",
    highlightsTitle: "Why This Project Stands Out",
    highlightsEyebrow: "Resume Highlights",
    highlight1: "Full-stack Bun + Elysia + React — not just another front-end playground.",
    highlight2: "Real AI product concepts: RAG, MCP-style tools, skills, and chat UX.",
    highlight3: "Pluggable storage (JSON / Supabase pgvector) and retrieval (keyword / vector).",
    highlight4: "Cleanly structured for a GitHub README, screenshots, and live demo.",
    localPanelTitle: "Local Model Chat",
    localPanelEyebrow: "Ollama Streaming",
    localIntro:
      "This panel streams directly from a local or LAN Ollama instance — great for demos, model switching and offline AI workflows.",
    localOllamaUrl: "Ollama URL",
    localModel: "Model",
    localTest: "Test connection",
    localUrlPlaceholder: "http://localhost:11434",
    localModelPlaceholder: "llama3.2",
    localNotChecked: "Ollama connection not checked yet.",
    localNeedUrl: "Enter an Ollama server URL first.",
    localChecking: "Checking Ollama...",
    localConnected: "Connected, found {{count}} model(s).",
    localNoModels: "Connected, but no models were returned.",
    localUnreachable:
      "Cannot reach Ollama. Confirm the service is running and the frontend origin is allowed.",
    localStreaming: "Local model is streaming...",
    localDone: "Local model reply complete.",
    localRequestFailed: "Request failed: {{error}}",
    localChatPlaceholder:
      "Talk to the local model. Enter to send, Shift + Enter for newline...",
    localSend: "Send to Ollama",
    localSending: "Streaming...",
    localSignalsTitle: "Why this is interesting",
    localSignalsEyebrow: "Portfolio Signal",
    localSignal1:
      "Shows the browser consuming Ollama streaming responses, not a static chat UI.",
    localSignal2:
      "You can contrast RAG answers with a pure local model chat to show you understand the boundaries.",
    localSignal3:
      "No cloud key required — works offline, on a private network, or with a self-hosted model.",
    localSignal4:
      "Easy to extend with conversation history, prompt templates, local knowledge injection and tool calls.",
    roleAssistant: "AI",
    roleUser: "You",
    roleLocalAssistant: "Local AI",
    generating: "Generating...",
    showReasoning: "Show reasoning",
    hideReasoning: "Hide reasoning"
  },
  addModal: {
    trigger: "Quick Add",
    title: "Add new content",
    description:
      "Paste a link — the server will extract, summarize, and embed it.",
    label: "URL",
    placeholder: "https://youtube.com/watch?v=...",
    hint: "Supported: YouTube, articles, blog posts, generic pages.",
    cancel: "Cancel",
    add: "Add",
    submitting: "Processing",
    defaultError: "Failed to ingest URL"
  },
  content: {
    openSource: "Open source",
    sourceYoutube: "youtube",
    sourceArticle: "article",
    sourceNote: "note",
    sourceOther: "other"
  },
  prompts: {
    rag1: "Explain MCP, skills and RAG in one sentence each.",
    rag2: "How do I showcase AI-assisted development on a resume?",
    rag3: "What kind of Bun + Elysia project would stand out in an interview?",
    local1: "Summarize in English what local models are best suited for.",
    local2: "Give me a refactor suggestion for a React component.",
    local3: "Explain the difference between RAG and a plain chat."
  }
} as const;

export type TranslationTree = {
  readonly [key: string]: string | TranslationTree;
};

export type Translations = {
  common: TranslationTree;
  sidebar: TranslationTree;
  home: TranslationTree;
  search: TranslationTree;
  settings: TranslationTree;
  chat: TranslationTree;
  addModal: TranslationTree;
  content: TranslationTree;
  prompts: TranslationTree;
};

export default en;
