import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Loader2, Link2, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ingestUrl } from "@/lib/api";

interface AddModalProps {
  onAdded?: () => void;
}

export function AddModal({ onAdded }: AddModalProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      await ingestUrl(url.trim());
      setUrl("");
      setOpen(false);
      onAdded?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : t("addModal.defaultError");
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button className="h-12 px-6 gap-2">
          <Plus className="h-5 w-5" />
          {t("addModal.trigger")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">{t("addModal.title")}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            {t("addModal.description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-3">
            <Label htmlFor="url" className="text-sm font-medium text-zinc-300">
              {t("addModal.label")}
            </Label>
            <div className="relative">
              <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                id="url"
                type="url"
                placeholder={t("addModal.placeholder")}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="h-12 pl-10 bg-zinc-900/50 border-zinc-800 focus:border-zinc-700"
                disabled={isLoading}
              />
            </div>
            <p className="text-xs text-zinc-500">{t("addModal.hint")}</p>
            {error && (
              <p className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="h-3 w-3" />
                {error}
              </p>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={isLoading}
              className="h-10"
            >
              {t("addModal.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !url.trim()}
              className="h-10 min-w-[100px]"
            >
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("addModal.submitting")}
                  </motion.div>
                ) : (
                  <motion.span
                    key="submit"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {t("addModal.add")}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
