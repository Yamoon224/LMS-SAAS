import type { Metadata } from "next";

import { FinancePageHeader } from "@/components/ui/finance-page-header";
import { RefundsPage } from "@/features/refunds/components/RefundsPage";

export const metadata: Metadata = {
  title: "Remboursements",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <FinancePageHeader page="refunds" />
      <RefundsPage />
    </div>
  );
}
