import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/RequirePermission";
import { PageHeader } from "@/components/ui/page-header";
import { CompliancePage } from "@/features/compliance/components/CompliancePage";

export const metadata: Metadata = {
  title: "Conformité",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Conformité"
        description="TVA des factures de vente, contrôles automatiques des remboursements et facturation électronique."
      />
      <RequirePermission permission="finance-settings.manage">
        <CompliancePage />
      </RequirePermission>
    </div>
  );
}
