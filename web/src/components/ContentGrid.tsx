import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, RefreshCw, AlertCircle, FileSearch } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ContentCard } from "@/components/ContentCard";
import { fetchContentItems } from "@/lib/api";
import type { ContentItem } from "@/lib/types";

interface ContentGridProps {
  refreshKey: number;
  onLoaded?: (items: ContentItem[]) => void;
}

export function ContentGrid({ refreshKey, onLoaded }: ContentGridProps) {
  const { t } = useTranslation();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchContentItems();
      setItems(payload.items);
      onLoaded?.(payload.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load content");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  if (loading && items.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        {t("home.loadingGrid")}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-900/50 bg-red-950/30 p-4 text-red-300 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium">{t("home.cannotReachApi")}</p>
          <p className="text-xs text-red-400/80 mt-1">{error}</p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t("common.retry")}
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/40 p-12 text-center">
        <FileSearch className="h-8 w-8 mx-auto text-zinc-700 mb-3" />
        <p className="text-sm text-zinc-400">{t("home.emptyTitle")}</p>
        <p className="text-xs text-zinc-500 mt-1">{t("home.emptyDescription")}</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
    >
      {items.map((item, index) => (
        <ContentCard key={item.id} item={item} index={index} />
      ))}
    </motion.div>
  );
}
