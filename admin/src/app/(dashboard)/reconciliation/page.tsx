import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/RequirePermission";
import { FinancePageHeader } from "@/components/ui/finance-page-header";
import { ReconciliationPage } from "@/features/reconciliation/components/ReconciliationPage";

export const metadata: Metadata = {
  title: "Rapprochement",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <FinancePageHeader page="reconciliation" />
      <RequirePermission permission="payments.reconcile">
        <ReconciliationPage />
      </RequirePermission>
    </div>
  );
}
