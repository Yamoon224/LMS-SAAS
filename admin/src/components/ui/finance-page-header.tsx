"use client";

import { PageHeader } from "@/components/ui/page-header";
import { useCopy } from "@/lib/i18n/client";

const KEYS = {
  refunds: ["refundsTitle", "refundsDescription"],
  reconciliation: ["reconciliationTitle", "reconciliationDescription"],
  settings: ["settingsTitle", "settingsDescription"],
} as const;

/** En-tête des pages financières, dans la langue de l'interface (les pages serveur ne portent que la clé). */
export function FinancePageHeader({ page }: { page: keyof typeof KEYS }) {
  const { pages } = useCopy().finance;
  const [title, description] = KEYS[page];
  return <PageHeader title={pages[title]} description={pages[description]} />;
}
