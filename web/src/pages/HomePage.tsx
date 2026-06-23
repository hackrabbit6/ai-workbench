import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, Plus, Search, MessageSquare, Settings as SettingsIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AddModal } from "@/components/AddModal";
import { ContentGrid } from "@/components/ContentGrid";

export function HomePage() {
  const { t } = useTranslation();
  const [refreshKey, setRefreshKey] = useState(0);
  const [count, setCount] = useState<number | null>(null);

  return (
    <div className="px-6 py-10 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-10"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-zinc-200 to-zinc-500 flex items-center justify-center">
            <Brain className="h-5 w-5 text-zinc-900" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-white">{t("home.title")}</h1>
            <p className="text-sm text-zinc-400">
              {count === null
                ? t("home.loadingSubtitle")
                : t("home.itemsIndexed", { count })}
            </p>
          </div>
        </div>
        <p className="text-sm text-zinc-400 max-w-2xl">{t("home.description")}</p>
      </motion.div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <AddModal onAdded={() => setRefreshKey((k) => k + 1)} />
        <Button
          asChild
          variant="outline"
          className="h-12 px-5 border-zinc-800 bg-transparent text-zinc-300 hover:bg-zinc-900"
        >
          <Link to="/search">
            <Search className="h-4 w-4 mr-2" />
            {t("home.openSearch")}
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-12 px-5 border-zinc-800 bg-transparent text-zinc-300 hover:bg-zinc-900"
        >
          <Link to="/chat">
            <MessageSquare className="h-4 w-4 mr-2" />
            {t("home.openChat")}
          </Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          className="h-12 px-5 text-zinc-400 hover:text-white"
        >
          <Link to="/settings">
            <SettingsIcon className="h-4 w-4 mr-2" />
            {t("home.openSettings")}
          </Link>
        </Button>
      </div>

      <ContentGrid refreshKey={refreshKey} onLoaded={(items) => setCount(items.length)} />

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="border-zinc-800 bg-zinc-950/40">
          <CardContent className="p-4">
            <Plus className="h-4 w-4 text-zinc-500 mb-2" />
            <p className="text-sm text-zinc-200 font-medium">{t("home.capQuickAddTitle")}</p>
            <p className="text-xs text-zinc-500 mt-1">{t("home.capQuickAddDesc")}</p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-950/40">
          <CardContent className="p-4">
            <Search className="h-4 w-4 text-zinc-500 mb-2" />
            <p className="text-sm text-zinc-200 font-medium">{t("home.capSearchTitle")}</p>
            <p className="text-xs text-zinc-500 mt-1">{t("home.capSearchDesc")}</p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-950/40">
          <CardContent className="p-4">
            <MessageSquare className="h-4 w-4 text-zinc-500 mb-2" />
            <p className="text-sm text-zinc-200 font-medium">{t("home.capChatTitle")}</p>
            <p className="text-xs text-zinc-500 mt-1">{t("home.capChatDesc")}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
