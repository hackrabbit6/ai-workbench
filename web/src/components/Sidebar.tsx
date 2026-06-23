import { Brain, Home, Search, Settings, Plus, Menu } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { NavLink } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useState } from "react";

export function Sidebar() {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { icon: Home, labelKey: "sidebar.home", href: "/" },
    { icon: Search, labelKey: "sidebar.search", href: "/search" },
    { icon: Settings, labelKey: "sidebar.settings", href: "/settings" }
  ] as const;

  const NavContent = ({ onNavClick }: { onNavClick?: () => void }) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-6 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-zinc-400 to-zinc-600 flex items-center justify-center">
            <Brain className="h-4 w-4 text-zinc-950" />
          </div>
          <span className="text-lg font-semibold text-white">{t("sidebar.brandName")}</span>
        </div>
        <LanguageSwitcher />
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === "/"}
              onClick={onNavClick}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300"
                )
              }
            >
              <Icon className="h-4 w-4" />
              {t(item.labelKey)}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-zinc-800">
        <NavLink
          to="/add"
          onClick={onNavClick}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-zinc-800 text-white hover:bg-zinc-700 transition-all duration-200"
        >
          <Plus className="h-4 w-4" />
          {t("sidebar.quickAdd")}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex fixed left-0 top-0 z-40 h-screen w-64 border-r border-zinc-800 bg-zinc-950/50 backdrop-blur-xl">
        <NavContent />
      </aside>

      <div className="lg:hidden fixed top-0 left-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0 border-zinc-800 bg-zinc-950">
                <SheetTitle className="sr-only">{t("sidebar.navigation")}</SheetTitle>
                <SheetDescription className="sr-only">
                  {t("sidebar.navDescription")}
                </SheetDescription>
                <NavContent onNavClick={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-zinc-400 to-zinc-600 flex items-center justify-center">
                <Brain className="h-3.5 w-3.5 text-zinc-950" />
              </div>
              <span className="text-base font-semibold text-white">
                {t("sidebar.brandName")}
              </span>
            </div>
          </div>
          <LanguageSwitcher />
        </div>
      </div>
    </>
  );
}
