import { useEffect, useState } from "react";
import { Loader2, Server, Database, Search, KeyRound, Cpu, Sparkles, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchApiMeta } from "@/lib/api";
import type { ApiMeta } from "@/lib/types";

function StatusBadge({
  ok,
  okText,
  offText
}: {
  ok: boolean;
  okText: string;
  offText: string;
}) {
  return (
    <Badge
      variant="outline"
      className={
        ok
          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
          : "bg-zinc-500/10 text-zinc-400 border-zinc-500/30"
      }
    >
      {ok ? okText : offText}
    </Badge>
  );
}

export function SettingsPage() {
  const { t } = useTranslation();
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchApiMeta()
      .then((payload) => {
        if (!cancelled) setMeta(payload);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load meta");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        {t("common.loading")}
      </div>
    );
  }

  if (error || !meta) {
    return (
      <div className="px-6 py-10 max-w-3xl mx-auto">
        <div className="rounded-lg border border-red-900/50 bg-red-950/30 p-4 text-red-300 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">{t("settings.cannotReach")}</p>
            <p className="text-xs text-red-400/80 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const vectorReady = meta.store_driver === "supabase" && meta.embedding_enabled;

  return (
    <div className="px-6 py-10 max-w-3xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Server className="h-4 w-4 text-zinc-500" />
          <span className="text-xs uppercase tracking-widest text-zinc-500">
            {t("settings.eyebrow")}
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-white">{t("settings.title")}</h1>
        <p className="text-sm text-zinc-400 mt-1">{t("settings.description")}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="border-zinc-800 bg-zinc-950/40">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 mb-1">{t("settings.storage")}</p>
            <p className="text-lg font-semibold text-white">{meta.store_driver}</p>
            <p className="text-xs text-zinc-500 mt-2">
              {meta.store_driver === "supabase"
                ? t("settings.storageSupabase")
                : t("settings.storageJson")}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-950/40">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 mb-1">{t("settings.retrieval")}</p>
            <p className="text-lg font-semibold text-white">{meta.retrieval_mode}</p>
            <p className="text-xs text-zinc-500 mt-2">
              {meta.retrieval_mode === "vector"
                ? t("settings.retrievalVector")
                : t("settings.retrievalKeyword")}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-950/40">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 mb-1">{t("settings.chat")}</p>
            <p className="text-lg font-semibold text-white">{meta.chat_mode}</p>
            <p className="text-xs text-zinc-500 mt-2">
              {meta.chat_mode === "openai-compatible"
                ? t("settings.chatOpenai")
                : t("settings.chatFallback")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-zinc-800 bg-zinc-950/40">
        <CardHeader>
          <CardTitle className="text-base">{t("settings.matrixTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span>{t("settings.matrixVectorSearch")}</span>
            <StatusBadge
              ok={vectorReady}
              okText={t("settings.matrixVectorReady")}
              offText={
                meta.store_driver === "supabase"
                  ? t("settings.matrixVectorNeedsKey")
                  : t("settings.matrixVectorNeedsSupabase")
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <span>{t("settings.matrixEmbeddings")}</span>
            <StatusBadge
              ok={meta.embedding_enabled}
              okText={t("settings.matrixEnabled")}
              offText={t("settings.matrixDisabled")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span>{t("settings.matrixOpenaiChat")}</span>
            <StatusBadge
              ok={meta.chat_mode === "openai-compatible"}
              okText={t("settings.matrixEnabled")}
              offText={t("settings.matrixLocalFallback")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span>{t("settings.matrixIngest")}</span>
            <StatusBadge
              ok={true}
              okText={t("settings.matrixEnabled")}
              offText={t("settings.matrixDisabled")}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-950/40">
        <CardHeader>
          <CardTitle className="text-base">{t("settings.metaTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <MetaRow
            icon={Server}
            label={t("settings.metaName")}
            description={t("settings.metaNameDesc")}
            value={meta.name}
          />
          <MetaRow
            icon={Server}
            label={t("settings.metaVersion")}
            description={t("settings.metaVersionDesc")}
            value={meta.version}
          />
          <MetaRow
            icon={Cpu}
            label={t("settings.metaChat")}
            description={t("settings.metaChatDesc")}
            value={meta.chat_mode}
          />
          <MetaRow
            icon={Database}
            label={t("settings.metaStore")}
            description={t("settings.metaStoreDesc")}
            value={meta.store_driver}
          />
          <MetaRow
            icon={Search}
            label={t("settings.metaRetrieval")}
            description={t("settings.metaRetrievalDesc")}
            value={meta.retrieval_mode}
          />
          <MetaRow
            icon={Sparkles}
            label={t("settings.metaEmbedding")}
            description={t("settings.metaEmbeddingDesc")}
            value={meta.embedding_enabled ? "true" : "false"}
          />
          <MetaRow
            icon={KeyRound}
            label={t("settings.metaCORS")}
            description={t("settings.metaCORSDesc")}
            value={meta.clientOrigin}
          />
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-950/40">
        <CardHeader>
          <CardTitle className="text-base">{t("settings.howToTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-zinc-400 space-y-2">
          <p>1. {t("settings.howToStep1")}</p>
          <p>2. {t("settings.howToStep2")}</p>
          <p>3. {t("settings.howToStep3")}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function MetaRow({
  icon: Icon,
  label,
  description,
  value
}: {
  icon: typeof Server;
  label: string;
  description: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <div className="flex items-start gap-2 min-w-0">
        <Icon className="h-4 w-4 text-zinc-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-zinc-200">{label}</p>
          <p className="text-xs text-zinc-500">{description}</p>
        </div>
      </div>
      <code className="text-xs font-mono text-zinc-300 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-md shrink-0">
        {value}
      </code>
    </div>
  );
}
