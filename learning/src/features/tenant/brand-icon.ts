import type { Metadata } from "next";

import { parseHexColor } from "./branding";

/** Route qui génère l'icône (SVG) aux couleurs de l'entreprise quand elle n'a pas de logo. */
export const BRAND_ICON_PATH = "/brand-icon";

/** Luminance relative (0 noir, 1 blanc) pour choisir un pictogramme lisible sur la couleur de l'entreprise. */
function isLight([r, g, b]: [number, number, number]): boolean {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

/**
 * Icône d'onglet de repli : le pictogramme « chapeau de diplômé » du favicon statique, sur la couleur principale de
 * l'entreprise (pictogramme blanc, ou sombre si la couleur est très claire). Renvoie null si la couleur est invalide :
 * l'appelant garde alors l'icône statique.
 */
export function brandIconSvg(primaryColor: string | null | undefined): string | null {
  const rgb = parseHexColor(primaryColor);
  if (!rgb) return null;
  const background = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  const glyph = isLight(rgb) ? "#0f172a" : "#ffffff";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<rect width="64" height="64" rx="14" fill="${background}"/>` +
    `<path d="M32 15 56 27 32 39 8 27Z" fill="${glyph}"/>` +
    `<path d="M19 34v9c0 3 6 7 13 7s13-4 13-7v-9l-13 6.5Z" fill="${glyph}" opacity=".8"/>` +
    `<rect x="52" y="28" width="3" height="16" rx="1.5" fill="${glyph}"/></svg>`
  );
}

/** Favicon statique de l'application (fichiers de public/), utilisé quand l'entreprise n'a ni logo ni couleur. */
export const STATIC_ICONS: NonNullable<Metadata["icons"]> = {
  icon: [
    { url: "/favicon.ico", sizes: "any" },
    { url: "/icon.svg", type: "image/svg+xml" },
  ],
  apple: [{ url: "/apple-icon.png" }],
};

/**
 * Icônes d'onglet de l'entreprise : son logo s'il existe (le navigateur le charge directement, aucun relais serveur),
 * sinon l'icône générée à sa couleur, sinon le favicon statique de l'application.
 */
export function tenantIcons(tenant: {
  logoUrl: string | null;
  primaryColor: string | null;
}): NonNullable<Metadata["icons"]> {
  if (tenant.logoUrl) {
    return { icon: [{ url: tenant.logoUrl }], apple: [{ url: tenant.logoUrl }] };
  }
  if (brandIconSvg(tenant.primaryColor)) {
    return { icon: [{ url: BRAND_ICON_PATH, type: "image/svg+xml" }] };
  }
  return STATIC_ICONS;
}
