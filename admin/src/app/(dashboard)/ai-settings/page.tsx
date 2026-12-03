import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/RequirePermission";
import { PageHeader } from "@/components/ui/page-header";
import { AiSettingsPage } from "@/features/ai-settings/components/AiSettingsPage";

export const metadata: Metadata = {
  title: "Génération IA",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Génération IA"
        description="Tarif en crédits par génération de contenu, limites de débit et revenus en crédits."
      />
      <RequirePermission permission="finance-settings.manage">
        <AiSettingsPage />
      </RequirePermission>
    </div>
  );
}
