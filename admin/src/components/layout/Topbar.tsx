"use client";

import { Bell, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { LanguageSwitcher } from "./LanguageSwitcher";
import { quickLinkItems } from "./nav-items";
import { UserMenu } from "./UserMenu";

import { Button } from "@/components/ui/button";
import { useAdminAlerts } from "@/features/analytics/hooks/useAdminAlerts";
import { usePermissions, useSession } from "@/features/session/hooks/useSession";
import { useCopy } from "@/lib/i18n/client";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { fmt } from "@/lib/i18n/format";

interface TopbarProps {
  collapsed: boolean;
  onOpenMenu: () => void;
  onToggleCollapsed: () => void;
}

function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("admin-theme", next ? "dark" : "light");
    } catch {
      // stockage indisponible : le thème reste valable pour la session en cours
    }
  }

  return { dark, toggle };
}

/** Libellé accessible de la pastille d'alertes (pur, testable). */
export function alertsBellLabel(criticalCount: number, layout: Dictionary["layout"]): string {
  if (criticalCount <= 0) return layout.alertsNone;
  if (criticalCount === 1) return layout.alertsOne;
  return fmt(layout.alertsMany, { count: criticalCount });
}

/**
 * Pastille d'alertes critiques (ADM-03) : lien vers le tableau de bord, rafraîchie chaque minute (hook partagé avec
 * le widget). Discrète à 0 (cloche seule) ; invisible sans la permission `analytics.view` ou en cas d'erreur.
 */
function AlertsBell() {
  const { layout } = useCopy();
  const { can } = usePermissions();
  const { data } = useAdminAlerts(can("analytics.view"));
  if (!can("analytics.view") || !data) return null;
  const count = data.criticalCount;

  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link href="/" aria-label={alertsBellLabel(count, layout)} title={alertsBellLabel(count, layout)}>
        <Bell className={count > 0 ? "h-4 w-4 text-danger" : "h-4 w-4 text-muted-foreground"} />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-white"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
}

/**
 * Raccourcis vers trois pages du menu (icône + libellé dès les écrans larges), filtrés par les permissions du JWT
 * (UX seulement : le backend reste la référence). La page courante est signalée.
 */
function QuickLinks() {
  const { layout } = useCopy();
  const { can } = usePermissions();
  const pathname = usePathname();
  const items = quickLinkItems().filter((item) => !item.permission || can(item.permission));
  if (items.length === 0) return null;

  return (
    <nav aria-label={layout.quickLinks} className="ms-1 flex items-center gap-1">
      {items.map((item) => {
        const isActive = pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Button
            key={item.href}
            asChild
            variant="ghost"
            size="sm"
            className={isActive ? "bg-brand/15 font-semibold text-brand hover:bg-brand/20" : "text-muted-foreground"}
          >
            <Link href={item.href} aria-current={isActive ? "page" : undefined} aria-label={item.label} title={item.label}>
              <Icon className="h-4 w-4" />
              <span className="ms-2 hidden xl:inline">{item.label}</span>
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}

/** Barre supérieure collante : hamburger (mobile/tablette), repli (desktop), thème, déconnexion. */
export function Topbar({ collapsed, onOpenMenu, onToggleCollapsed }: TopbarProps) {
  const { dark, toggle } = useTheme();
  const { data: session } = useSession();
  const { layout } = useCopy();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label={layout.openMenu}>
        <Menu className="h-5 w-5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="hidden lg:inline-flex"
        onClick={onToggleCollapsed}
        aria-label={collapsed ? layout.expandMenu : layout.collapseMenu}
        aria-expanded={!collapsed}
        aria-controls="sidebar"
        title={(collapsed ? layout.expandMenuTitle : layout.collapseMenuTitle) + " (Ctrl+B)"}
      >
        {collapsed ? (
          <PanelLeftOpen className="h-4 w-4 rtl:-scale-x-100" />
        ) : (
          <PanelLeftClose className="h-4 w-4 rtl:-scale-x-100" />
        )}
      </Button>

      <QuickLinks />

      <div className="ms-auto flex items-center gap-1">
        {session && session.roles.length > 0 && (
          <span className="me-2 hidden max-w-[16rem] truncate text-xs text-muted-foreground md:inline" title={session.roles.join(", ")}>
            {session.roles.join(", ")}
          </span>
        )}
        <LanguageSwitcher />
        <AlertsBell />
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label={dark ? layout.themeLight : layout.themeDark}
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <UserMenu variant="topbar" />
      </div>
    </header>
  );
}
