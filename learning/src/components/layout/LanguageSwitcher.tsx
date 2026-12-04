"use client";

import { Check, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";

import { LanguageFlag, LOCALE_ISO } from "./LanguageFlag";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCopy, useLocale } from "@/lib/i18n/client";
import { isLocale, LOCALE_COOKIE, LOCALE_NAMES } from "@/lib/i18n/locales";
import type { Locale } from "@/lib/i18n/locales";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Choix de la langue de l'interface (PUB-15) : drapeau + code ISO à 2 lettres, mémorisé dans un cookie ; la page est rechargée côté serveur. */
export function LanguageSwitcher({ locales }: { locales: Locale[] }) {
  const copy = useCopy();
  const current = useLocale();
  const router = useRouter();

  if (locales.length < 2) return null;

  function choose(value: string) {
    if (!isLocale(value)) return;
    document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${copy.nav.language} : ${LOCALE_NAMES[current]}`}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-card px-2.5 text-sm font-semibold hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <LanguageFlag locale={current} />
        <span>{LOCALE_ISO[current]}</span>
        <ChevronDown className="h-3.5 w-3.5 text-subtle" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[12rem]">
        {locales.map((locale) => (
          <DropdownMenuItem key={locale} lang={locale} onSelect={() => choose(locale)} aria-current={locale === current ? "true" : undefined}>
            <LanguageFlag locale={locale} />
            <span className="w-6 font-semibold">{LOCALE_ISO[locale]}</span>
            <span className="flex-1">{LOCALE_NAMES[locale]}</span>
            {locale === current && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
