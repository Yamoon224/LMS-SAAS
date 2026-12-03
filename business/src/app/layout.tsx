import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";

import { Providers } from "./providers";

import { getTenantIcons } from "@/lib/tenant-icons";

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

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: {
      default: "Back-office Entreprise - SaaS LMS",
      template: "%s - Entreprise SaaS LMS",
    },
    description: "Back-office Entreprise : gestion des formations, apprenants et équipes.",
    // Logo de l'entreprise s'il existe, sinon icône de l'application.
    icons: await getTenantIcons(),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// Langues RTL supportées : si la locale active en fait partie, dir="rtl".
const RTL_LOCALES = ["ar"];
const defaultLocale = "fr";

// Applique le thème mémorisé avant l'hydratation (évite un flash). Clair par défaut : le sombre n'est appliqué que s'il a été choisi explicitement.
const THEME_SCRIPT = `try{var t=localStorage.getItem("business-theme");if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const dir = RTL_LOCALES.includes(defaultLocale) ? "rtl" : "ltr";

  return (
    <html
      lang={defaultLocale}
      dir={dir}
      className={`${plexSans.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
