import { brandIconSvg } from "@/features/tenant/brand-icon";
import { getTenantProfile } from "@/features/tenant/tenant.server";

/**
 * Icône d'onglet générée à la couleur principale de l'entreprise (repli quand elle n'a pas de logo). Le tenant vient du
 * middleware (cette route n'est pas exclue de son matcher). Sans couleur valide : retour au favicon statique.
 */
export async function GET(): Promise<Response> {
  const tenant = await getTenantProfile();
  const svg = brandIconSvg(tenant.primaryColor);
  if (!svg) {
    return new Response(null, { status: 307, headers: { Location: "/icon.svg" } });
  }
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
