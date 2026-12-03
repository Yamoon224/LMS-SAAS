"use client";

import { PageHeader } from "@/components/ui/page-header";
import { useCopy } from "@/lib/i18n/client";

/** En-tête de l'accueil, dans la langue de l'interface. */
export function DashboardHeader() {
  const { dashboard } = useCopy();
  return <PageHeader title={dashboard.title} description={dashboard.description} />;
}
