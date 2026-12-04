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
      <rect width="30" height="20" fill="#fff" />
      <rect y="0.00" width="30" height="1.54" fill="#b22234" />
      <rect y="3.08" width="30" height="1.54" fill="#b22234" />
      <rect y="6.15" width="30" height="1.54" fill="#b22234" />
      <rect y="9.23" width="30" height="1.54" fill="#b22234" />
      <rect y="12.31" width="30" height="1.54" fill="#b22234" />
      <rect y="15.38" width="30" height="1.54" fill="#b22234" />
      <rect y="18.46" width="30" height="1.54" fill="#b22234" />
      <rect width="12" height="10.77" fill="#3c3b6e" />
      <circle cx="1.6" cy="1.5" r=".42" fill="#fff" />
      <circle cx="3.8" cy="1.5" r=".42" fill="#fff" />
      <circle cx="6.0" cy="1.5" r=".42" fill="#fff" />
      <circle cx="8.2" cy="1.5" r=".42" fill="#fff" />
      <circle cx="10.4" cy="1.5" r=".42" fill="#fff" />
      <circle cx="1.6" cy="3.4" r=".42" fill="#fff" />
      <circle cx="3.8" cy="3.4" r=".42" fill="#fff" />
      <circle cx="6.0" cy="3.4" r=".42" fill="#fff" />
      <circle cx="8.2" cy="3.4" r=".42" fill="#fff" />
      <circle cx="10.4" cy="3.4" r=".42" fill="#fff" />
      <circle cx="1.6" cy="5.3" r=".42" fill="#fff" />
      <circle cx="3.8" cy="5.3" r=".42" fill="#fff" />
      <circle cx="6.0" cy="5.3" r=".42" fill="#fff" />
      <circle cx="8.2" cy="5.3" r=".42" fill="#fff" />
      <circle cx="10.4" cy="5.3" r=".42" fill="#fff" />
      <circle cx="1.6" cy="7.2" r=".42" fill="#fff" />
      <circle cx="3.8" cy="7.2" r=".42" fill="#fff" />
      <circle cx="6.0" cy="7.2" r=".42" fill="#fff" />
      <circle cx="8.2" cy="7.2" r=".42" fill="#fff" />
      <circle cx="10.4" cy="7.2" r=".42" fill="#fff" />
      <circle cx="1.6" cy="9.1" r=".42" fill="#fff" />
      <circle cx="3.8" cy="9.1" r=".42" fill="#fff" />
      <circle cx="6.0" cy="9.1" r=".42" fill="#fff" />
      <circle cx="8.2" cy="9.1" r=".42" fill="#fff" />
      <circle cx="10.4" cy="9.1" r=".42" fill="#fff" />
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
