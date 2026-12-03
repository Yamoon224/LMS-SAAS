/** Langues de l'interface Admin : les mêmes huit que l'application apprenant (fr par défaut). */
export const LOCALES = ["fr", "en", "es", "pt", "ar", "zh", "ru", "tr"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fr";

/** Cookie (lisible côté serveur) qui mémorise le choix de langue de l'Admin. */
export const LOCALE_COOKIE = "admin_locale";

/** Langues écrites de droite à gauche : le document passe en dir="rtl". */
const RTL_LOCALES: readonly Locale[] = ["ar"];

/** Nom de chaque langue dans sa propre langue (sélecteur). */
export const LOCALE_NAMES: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  es: "Español",
  pt: "Português",
  ar: "العربية",
  zh: "中文",
  ru: "Русский",
  tr: "Türkçe",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Valeur de cookie inconnue ou absente : langue par défaut (jamais d'erreur). */
export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function textDirection(locale: Locale): "ltr" | "rtl" {
  return RTL_LOCALES.includes(locale) ? "rtl" : "ltr";
}
