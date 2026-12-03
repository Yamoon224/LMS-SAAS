"use client";

import { useComplianceSettings } from "../hooks/useCompliance";

import { ComplianceSettingsForm } from "./ComplianceSettingsForm";
import { EInvoicesCard } from "./EInvoicesCard";

import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { Skeleton } from "@/components/ui/skeleton";

/** Conformité : TVA, contrôles automatiques des remboursements et suivi de la facturation électronique. */
export function CompliancePage() {
  const { data, isLoading, isError, error, refetch } = useComplianceSettings();

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError || !data) {
    return (
      <ErrorBanner
        title="Impossible de charger les paramètres de conformité."
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <ComplianceSettingsForm data={data} />
      <EInvoicesCard />
    </div>
  );
}
