import { Check, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const current = (i18n.resolvedLanguage ?? i18n.language ?? "en") as SupportedLanguage;

  function pick(lang: SupportedLanguage) {
    void i18n.changeLanguage(lang);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-zinc-400 hover:text-white"
          aria-label={t("sidebar.language")}
        >
          <Globe className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[140px] bg-zinc-950 border-zinc-800">
        <DropdownMenuLabel className="text-xs uppercase tracking-widest text-zinc-500">
          {t("sidebar.language")}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-zinc-800" />
        {SUPPORTED_LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang}
            onSelect={() => pick(lang)}
            className="text-zinc-200 focus:bg-zinc-900 focus:text-white cursor-pointer"
          >
            <span className="flex-1">{LANGUAGE_LABELS[lang]}</span>
            {current === lang && <Check className="h-3.5 w-3.5 text-emerald-400" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
