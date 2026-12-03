"use client";

import { createContext, useContext, useMemo } from "react";

import { dictionaries } from "./dictionaries";
import type { Dictionary } from "./dictionaries";
import { DEFAULT_LOCALE } from "./locales";
import type { Locale } from "./locales";

interface I18nValue {
  locale: Locale;
  copy: Dictionary;
}

const I18nContext = createContext<I18nValue>({
  locale: DEFAULT_LOCALE,
  copy: dictionaries[DEFAULT_LOCALE],
});

/** Fournit la langue (une chaîne, sérialisable) et son dictionnaire aux composants client. */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, copy: dictionaries[locale] }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Dictionnaire de la langue courante ; sans fournisseur, le français (jamais d'erreur). */
export function useCopy(): Dictionary {
  return useContext(I18nContext).copy;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}

/** Libellé d'une entrée du menu : traduit si connu, sinon le libellé français d'origine. */
export function navItemLabel(copy: Dictionary, href: string, fallback: string): string {
  const key = href === "/" ? "home" : href.slice(1);
  return (copy.nav.items as Record<string, string>)[key] ?? fallback;
}

const GROUP_KEYS: Record<string, keyof Dictionary["nav"]["groups"]> = {
  Plateforme: "platform",
  Finances: "finance",
  Supervision: "supervision",
  Suivi: "tracking",
};

export function navGroupLabel(copy: Dictionary, label: string): string {
  const key = GROUP_KEYS[label];
  return key ? copy.nav.groups[key] : label;
}
