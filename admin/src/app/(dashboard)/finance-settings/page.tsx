import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/RequirePermission";
import { FinancePageHeader } from "@/components/ui/finance-page-header";
import { FinanceSettingsPage } from "@/features/finance-settings/components/FinanceSettingsPage";

export const metadata: Metadata = {
  title: "Paramètres financiers",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <FinancePageHeader page="settings" />
      <RequirePermission permission="finance-settings.manage">
        <FinanceSettingsPage />
      </RequirePermission>
    </div>
  );
}
