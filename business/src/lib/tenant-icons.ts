import "server-only";

import type { Metadata } from "next";

import { buildBackendHostHeader, getResolvedTenantSlug } from "./tenant";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/v1";

/** Icônes de l'application : ordre = priorité du navigateur (le favicon.ico d'abord, puis le SVG). */
const STATIC_ICONS: NonNullable<Metadata["icons"]> = {
  icon: [
    { url: "/favicon.ico", sizes: "any" },
    { url: "/icon.svg", type: "image/svg+xml" },
  ],
  apple: [{ url: "/apple-icon.png" }],
};

/** Une adresse de logo n'est reprise que si elle est en https (ou http://localhost, développement). */
export function safeIconUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const localDev = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
    return url.protocol === "https:" || localDev ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Icônes d'onglet : le logo de l'entreprise s'il existe, sinon l'icône statique de l'application. */
export function iconsForLogo(logoUrl: unknown): NonNullable<Metadata["icons"]> {
  const logo = safeIconUrl(logoUrl);
  return logo ? { icon: [{ url: logo }], apple: [{ url: logo }] } : STATIC_ICONS;
}

/** Lit le logo dans GET /public/tenant (route publique) ; tout échec donne l'icône statique. */
export async function getTenantIcons(): Promise<NonNullable<Metadata["icons"]>> {
  const slug = await getResolvedTenantSlug();
  if (!slug) return STATIC_ICONS;
  try {
    const response = await fetch(`${API_URL}/public/tenant`, {
      headers: { Accept: "application/json", "X-Forwarded-Host": buildBackendHostHeader(slug) },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return STATIC_ICONS;
    const body = (await response.json()) as { branding?: { logoUrl?: unknown } };
    return iconsForLogo(body.branding?.logoUrl);
  } catch {
    return STATIC_ICONS;
  }
}
