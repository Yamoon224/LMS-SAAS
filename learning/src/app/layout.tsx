import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";

import { Providers } from "./providers";

import { tenantIcons } from "@/features/tenant/brand-icon";
import { primaryColorCss } from "@/features/tenant/branding";
import { getTenantProfile } from "@/features/tenant/tenant.server";
import { I18nProvider } from "@/lib/i18n/client";
import { textDirection } from "@/lib/i18n/locales";
import { getCopy, getLocale } from "@/lib/i18n/server";

const inter = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});
const spaceGrotesk = localFont({
  src: [
    { path: "./fonts/space-grotesk-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/space-grotesk-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/space-grotesk-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

/**
 * Polices auto-hébergées (aucune requête vers Google Fonts au build : un échec réseau ne casse plus le déploiement).
 * Cyrillique et latin étendu (turc : ğ ş İ) : tranches IBM Plex Sans appliquées seulement pour `ru` et `tr`.
 * Arabe et chinois : polices système (repli défini dans globals.css).
 */
const plexExtended = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-ext-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-ext-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/ibm-plex-sans-cyrillic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-cyrillic-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-sans-cyrillic-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-sans-ext",
  display: "swap",
  preload: false,
});

const SCRIPT_FONT_CLASS: Partial<Record<string, string>> = {
  ru: plexExtended.variable,
  tr: plexExtended.variable,
};

export async function generateMetadata(): Promise<Metadata> {
  const [copy, tenant] = await Promise.all([getCopy(), getTenantProfile()]);
  return {
    // Logo de l'entreprise, sinon icône à sa couleur, sinon favicon statique de l'application.
    icons: tenantIcons(tenant),
    title: { default: copy.meta.siteTitle, template: `%s · ${copy.meta.siteTitle}` },
    description: copy.meta.siteDescription,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [tenant, locale] = await Promise.all([getTenantProfile(), getLocale()]);
  const brandCss = primaryColorCss(tenant.primaryColor);
  return (
    <html
      lang={locale}
      dir={textDirection(locale)}
      className={`${inter.variable} ${spaceGrotesk.variable} ${SCRIPT_FONT_CLASS[locale] ?? ""}`.trim()}
    >
      <head>{brandCss && <style dangerouslySetInnerHTML={{ __html: brandCss }} />}</head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <I18nProvider locale={locale}>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
