import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cookies } from "next/headers";

import "./globals.css";

import { Providers } from "./providers";

import { I18nProvider } from "@/lib/i18n/client";
import { LOCALE_COOKIE, resolveLocale, textDirection } from "@/lib/i18n/locales";

const plexSans = localFont({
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

export const metadata: Metadata = {
  title: {
    default: "Admin - SaaS LMS",
    template: "%s - Admin SaaS LMS",
  },
  description: "Back-office Admin plateforme : entreprises, plans, finances et audit.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// Applique le thème mémorisé avant l'hydratation (évite un flash). Clair par défaut : le sombre n'est appliqué que s'il a été choisi explicitement.
const THEME_SCRIPT = `try{var t=localStorage.getItem("admin-theme");if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Langue choisie dans le sélecteur (cookie) ; `dir` passe en rtl pour l'arabe.
  const locale = resolveLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  const dir = textDirection(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${plexSans.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <I18nProvider locale={locale}>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
