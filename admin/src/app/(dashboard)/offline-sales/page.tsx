import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/RequirePermission";
import { PageHeader } from "@/components/ui/page-header";
import { OfflineSalesPage } from "@/features/offline-sales/components/OfflineSalesPage";

export const metadata: Metadata = {
  title: "Ventes hors plateforme",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ventes hors plateforme"
        description="Paiements hors ligne (virement, espèces, mobile money direct) déclarés par les entreprises, avec leur statut de validation."
      />
      <RequirePermission permission="wallet.view-all">
        <OfflineSalesPage />
      </RequirePermission>
    </div>
  );
}
