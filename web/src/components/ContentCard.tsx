import { motion } from "framer-motion";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Youtube, FileText, StickyNote, ExternalLink, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ContentItem, SourceType } from "@/lib/types";

interface ContentCardProps {
  item: ContentItem;
  index: number;
}

const sourceIcons: Record<SourceType, typeof Youtube> = {
  youtube: Youtube,
  article: FileText,
  note: StickyNote,
  other: FileText
};

const sourceColors: Record<SourceType, string> = {
  youtube: "bg-red-500/10 text-red-400 border-red-500/20",
  article: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  note: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  other: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
};

export function ContentCard({ item, index }: ContentCardProps) {
  const { t, i18n } = useTranslation();
  const Icon = sourceIcons[item.source_type] ?? FileText;
  const colorClass = sourceColors[item.source_type] ?? sourceColors.other;
  const description = item.summary ?? item.content;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
    >
      <Card className="group h-full border-zinc-800 bg-zinc-950/50 backdrop-blur-sm hover:border-zinc-700 hover:shadow-lg hover:shadow-zinc-950/50 transition-all duration-300 overflow-hidden">
        {item.cover_image && (
          <div className="aspect-video w-full overflow-hidden bg-zinc-900">
            <img
              src={item.cover_image}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        )}

        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <Badge variant="outline" className={`${colorClass} shrink-0`}>
              <Icon className="h-3 w-3 mr-1" />
              {item.source_type}
            </Badge>
          </div>
          <h3 className="text-base font-semibold text-white line-clamp-2 leading-tight mt-2">
            {item.title}
          </h3>
        </CardHeader>

        <CardContent className="flex-1">
          <p className="text-sm text-zinc-400 line-clamp-3 leading-relaxed">
            {description}
          </p>

          {item.keywords && item.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {item.keywords.slice(0, 3).map((keyword, idx) => (
                <span
                  key={`${item.id}-kw-${idx}`}
                  className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-zinc-800/50 text-zinc-400 border border-zinc-700/50"
                >
                  {keyword}
                </span>
              ))}
              {item.keywords.length > 3 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium text-zinc-500">
                  +{item.keywords.length - 3}
                </span>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-3 border-t border-zinc-800/50">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Clock className="h-3 w-3" />
              <span>
                {new Date(item.created_at).toLocaleDateString(
                  i18n.language === "zh" ? "zh-CN" : "en-US",
                  { month: "short", day: "numeric" }
                )}
              </span>
            </div>
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
              >
                {t("content.openSource")}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
