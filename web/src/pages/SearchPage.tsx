import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Loader2, FileSearch, Sparkles, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { semanticSearch } from "@/lib/api";
import type { SearchResult, SearchResponse } from "@/lib/types";

const sourceColors: Record<string, string> = {
  youtube: "bg-red-500/10 text-red-400 border-red-500/20",
  article: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  note: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  other: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
};

export function SearchPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [mode, setMode] = useState<SearchResponse["mode"] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setMode(null);
      setSubmitted("");
      setError(null);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      setSubmitted(query.trim());
      try {
        const response = await semanticSearch(query.trim(), 12);
        setResults(response.matches);
        setMode(response.mode);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setSubmitted(query.trim());
    setLoading(true);
    setError(null);
    semanticSearch(query.trim(), 12)
      .then((response) => {
        setResults(response.matches);
        setMode(response.mode);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Search failed"))
      .finally(() => setLoading(false));
  }

  return (
    <div className="px-6 py-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Search className="h-4 w-4 text-zinc-500" />
          <span className="text-xs uppercase tracking-widest text-zinc-500">
            {t("search.eyebrow")}
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-white">{t("search.title")}</h1>
        <p className="text-sm text-zinc-400 mt-1">{t("search.description")}</p>
      </div>

      <form onSubmit={onSubmit} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search.placeholder")}
            className="h-12 pl-10 bg-zinc-900/50 border-zinc-800"
          />
        </div>
        <Button type="submit" className="h-12 px-6" disabled={!query.trim()}>
          {t("search.button")}
        </Button>
      </form>

      {mode && (
        <div className="mb-4 text-xs text-zinc-500 flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5" />
          {submitted ? t("search.resultsFor", { query: submitted }) : t("search.idleLabel")}
          <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400">
            {mode} {t("search.retrieval")}
          </span>
        </div>
      )}

      {loading && (
        <div className="flex items-center text-zinc-500 py-12 justify-center">
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
          {t("search.searching")}
        </div>
      )}

      {error && !loading && (
        <div className="rounded-lg border border-red-900/50 bg-red-950/30 p-4 text-red-300 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && submitted && results.length === 0 && (
        <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/40 p-12 text-center">
          <FileSearch className="h-8 w-8 mx-auto text-zinc-700 mb-3" />
          <p className="text-sm text-zinc-400">{t("search.noMatches", { query: submitted })}</p>
          <p className="text-xs text-zinc-500 mt-1">{t("search.noMatchesHint")}</p>
        </div>
      )}

      {!loading && !error && !submitted && (
        <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/40 p-12 text-center">
          <Search className="h-8 w-8 mx-auto text-zinc-700 mb-3" />
          <p className="text-sm text-zinc-400">{t("search.idleHint")}</p>
        </div>
      )}

      <div className="space-y-3">
        {results.map((item) => (
          <Card
            key={item.id}
            className="border-zinc-800 bg-zinc-950/40 hover:border-zinc-700 transition-colors"
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge
                      variant="outline"
                      className={sourceColors[item.source_type] ?? sourceColors.other}
                    >
                      {item.source_type}
                    </Badge>
                    {typeof item.score === "number" && (
                      <span className="text-xs text-zinc-500">
                        {t("search.score", { value: item.score.toFixed(2) })}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-medium text-white truncate">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-400 line-clamp-2 mt-1">
                    {item.summary ?? item.content}
                  </p>
                </div>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-500 hover:text-white shrink-0"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!loading && results.length > 0 && (
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-xs text-zinc-500 hover:text-zinc-300 inline-flex items-center gap-1"
          >
            {t("search.backToAll")}
          </Link>
        </div>
      )}
    </div>
  );
}
