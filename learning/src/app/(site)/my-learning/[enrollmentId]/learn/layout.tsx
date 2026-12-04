import { PlayerShell } from "@/features/player/components/PlayerShell";
import { getTenantProfile } from "@/features/tenant/tenant.server";

/** Le lecteur s'affiche en plein écran, au-dessus de l'en-tête et du pied de page du site (voir PlayerShell). */
export default async function LearnLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ enrollmentId: string }>;
}) {
  const [{ enrollmentId }, tenant] = await Promise.all([params, getTenantProfile()]);
  return (
    <PlayerShell enrollmentId={enrollmentId} tenantName={tenant.name} logoUrl={tenant.logoUrl}>
      {children}
    </PlayerShell>
  );
}
