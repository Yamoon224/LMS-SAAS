"use client";

import { Languages } from "lucide-react";

import { useCopy, useLocale } from "@/lib/i18n/client";
import { isLocale, LOCALE_COOKIE, LOCALE_NAMES, LOCALES } from "@/lib/i18n/locales";

/**
 * Sélecteur de langue de l'interface Admin. Le choix est mémorisé dans un cookie (un an) lu par le layout serveur,
 * qui fixe `lang` et `dir` (RTL pour l'arabe) ; la page est rechargée pour appliquer la langue partout.
 */
export function LanguageSwitcher() {
  const locale = useLocale();
  const copy = useCopy();

  function change(value: string) {
    if (!isLocale(value) || value === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  return (
    <label className="text-muted-foreground flex items-center gap-1">
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{copy.language.label}</span>
      <select
        value={locale}
        onChange={(event) => change(event.target.value)}
        className="border-border text-foreground h-8 rounded-md border bg-transparent px-1 text-xs"
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_NAMES[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
