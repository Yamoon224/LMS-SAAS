import type { Locale } from "@/lib/i18n/locales";

/** Code ISO 639-1 affiché à côté du drapeau (identique à l'identifiant de la langue). */
export const LOCALE_ISO: Record<Locale, string> = {
  fr: "FR",
  en: "EN",
  es: "ES",
  de: "DE",
  ar: "AR",
  zh: "ZH",
  ru: "RU",
  tr: "TR",
};

/** Contenu SVG de chaque drapeau (3:2, viewBox 0 0 30 20). Dessinés en SVG : les emoji de drapeaux ne s'affichent pas sous Windows. */
const FLAGS: Record<Locale, React.ReactNode> = {
  fr: (
    <>
      <rect width="10" height="20" fill="#1f3f9a" />
      <rect x="10" width="10" height="20" fill="#fff" />
      <rect x="20" width="10" height="20" fill="#e1262d" />
    </>
  ),
  en: (
    <>
      <rect width="30" height="20" fill="#1f3a7a" />
      <path d="M0 0 30 20M30 0 0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0 30 20M30 0 0 20" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6.5" />
      <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="3.6" />
    </>
  ),
  es: (
    <>
      <rect width="30" height="20" fill="#c60b1e" />
      <rect y="5" width="30" height="10" fill="#ffc400" />
    </>
  ),
  de: (
    <>
      <rect width="30" height="7" fill="#111" />
      <rect y="6.67" width="30" height="6.67" fill="#dd0000" />
      <rect y="13.33" width="30" height="6.67" fill="#ffce00" />
    </>
  ),
  ar: (
    <>
      <rect width="30" height="20" fill="#0a7a3d" />
      <rect x="6" y="9" width="18" height="1.8" rx=".9" fill="#fff" />
      <rect x="8" y="12.6" width="14" height="1.2" rx=".6" fill="#fff" />
    </>
  ),
  zh: (
    <>
      <rect width="30" height="20" fill="#de2910" />
      <path d="m6 3 1.2 3.6h3.8l-3.1 2.2 1.2 3.6L6 10.2 2.9 12.4l1.2-3.6L1 6.6h3.8z" fill="#ffde00" />
    </>
  ),
  ru: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <rect y="6.67" width="30" height="6.67" fill="#0039a6" />
      <rect y="13.33" width="30" height="6.67" fill="#d52b1e" />
    </>
  ),
  tr: (
    <>
      <rect width="30" height="20" fill="#e30a17" />
      <circle cx="11" cy="10" r="5" fill="#fff" />
      <circle cx="12.5" cy="10" r="4" fill="#e30a17" />
      <path d="m17.3 10 3.2-1-2 2.7v-3.4l2 2.7z" fill="#fff" />
    </>
  ),
};

/** Drapeau décoratif (le nom de la langue est toujours présent en texte à côté). */
export function LanguageFlag({ locale, className }: { locale: Locale; className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      aria-hidden="true"
      focusable="false"
      className={className ?? "h-4 w-6 shrink-0 rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.15)]"}
    >
      {FLAGS[locale]}
    </svg>
  );
}
