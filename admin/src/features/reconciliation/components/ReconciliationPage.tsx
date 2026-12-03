"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";

import { useReconciliationOverview, useRefundDuplicate, useReplayWebhook } from "../hooks/useReconciliation";
import type { PendingPayment, SuspectedDuplicate, WebhookFailure } from "../schemas/reconciliation.schema";

import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { useTenants } from "@/features/tenants/hooks/useTenants";
import { formatDateTime, formatNumber } from "@/lib/format";
import { useCopy } from "@/lib/i18n/client";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { fmt } from "@/lib/i18n/format";

type T = Dictionary["finance"]["reconciliation"];

/** Âge lisible d'un paiement en attente (minutes, puis heures, puis jours), dans la langue de l'interface. */
function ageLabel(from: Date, t: T, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - from.getTime()) / 60_000));
  if (minutes < 60) return fmt(t.ageMinutes, { n: minutes });
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? fmt(t.ageHours, { n: hours }) : fmt(t.ageDays, { n: Math.floor(hours / 24) });
}

function outcomeLabel(outcome: string, t: T): string {
  if (outcome === "ERROR") return t.outcomeError;
  if (outcome === "UNKNOWN_REFERENCE") return t.outcomeUnknown;
  return outcome;
}

function replayMessage(outcome: string, t: T): string {
  if (outcome === "PROCESSED") return t.replayProcessed;
  if (outcome === "DUPLICATE") return t.replayDuplicate;
  if (outcome === "UNKNOWN_REFERENCE") return t.replayUnknown;
  return t.replayDone;
}

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function pendingColumns(tenantName: (id: string) => string, t: T): DataTableColumn<PendingPayment>[] {
  return [
    {
      id: "createdAt",
      header: t.created,
      accessor: (payment) => payment.createdAt,
      exportValue: (payment) => formatDateTime(payment.createdAt),
      cell: (payment) => (
        <div className="flex flex-col">
          <span>{formatDateTime(payment.createdAt)}</span>
          <span className="text-xs text-muted-foreground">{fmt(t.ago, { age: ageLabel(payment.createdAt, t) })}</span>
        </div>
      ),
      mobile: "secondary",
    },
    {
      id: "tenant",
      header: t.tenant,
      accessor: (payment) => tenantName(payment.tenantId),
      exportValue: (payment) => tenantName(payment.tenantId),
      cell: (payment) => tenantName(payment.tenantId),
      mobile: "primary",
    },
    {
      id: "provider",
      header: t.providerMethod,
      accessor: (payment) => `${payment.providerCode} ${payment.method}`,
      exportValue: (payment) => `${payment.providerCode} ${payment.method}`,
      cell: (payment) => `${payment.providerCode} · ${payment.method}`,
    },
    {
      id: "amount",
      header: t.amount,
      accessor: (payment) => payment.amount,
      exportValue: (payment) => payment.amount,
      cell: (payment) => `${formatNumber(payment.amount)} ${payment.currency}`,
    },
  ];
}

function webhookColumns(
  onReplay: (failure: WebhookFailure) => void,
  pendingId: string | null,
  t: T,
): DataTableColumn<WebhookFailure>[] {
  return [
    {
      id: "receivedAt",
      header: t.received,
      accessor: (failure) => failure.receivedAt,
      exportValue: (failure) => formatDateTime(failure.receivedAt),
      cell: (failure) => <span className="text-muted-foreground">{formatDateTime(failure.receivedAt)}</span>,
      mobile: "secondary",
    },
    {
      id: "provider",
      header: t.provider,
      accessor: (failure) => failure.providerCode,
      exportValue: (failure) => failure.providerCode,
      cell: (failure) => failure.providerCode,
      mobile: "primary",
    },
    {
      id: "outcome",
      header: t.outcome,
      accessor: (failure) => failure.outcome,
      exportValue: (failure) => outcomeLabel(failure.outcome, t),
      cell: (failure) => outcomeLabel(failure.outcome, t),
    },
    {
      id: "actions",
      header: t.actions,
      accessor: () => "",
      cell: (failure) =>
        failure.replayable ? (
          <Button size="sm" variant="outline" disabled={pendingId === failure.id} onClick={() => onReplay(failure)}>
            {t.replay}
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">{t.noReference}</span>
        ),
    },
  ];
}

function duplicateColumns(
  tenantName: (id: string) => string,
  onRefund: (duplicate: SuspectedDuplicate) => void,
  t: T,
): DataTableColumn<SuspectedDuplicate>[] {
  return [
    {
      id: "createdAt",
      header: t.duplicatePaid,
      accessor: (duplicate) => duplicate.createdAt,
      exportValue: (duplicate) => formatDateTime(duplicate.createdAt),
      cell: (duplicate) => (
        <div className="flex flex-col">
          <span>{formatDateTime(duplicate.createdAt)}</span>
          <span className="text-xs text-muted-foreground">{fmt(t.original, { date: formatDateTime(duplicate.originalCreatedAt) })}</span>
        </div>
      ),
      mobile: "secondary",
    },
    {
      id: "tenant",
      header: t.tenant,
      accessor: (duplicate) => tenantName(duplicate.tenantId),
      exportValue: (duplicate) => tenantName(duplicate.tenantId),
      cell: (duplicate) => tenantName(duplicate.tenantId),
      mobile: "primary",
    },
    {
      id: "amount",
      header: t.amount,
      accessor: (duplicate) => duplicate.amount,
      exportValue: (duplicate) => duplicate.amount,
      cell: (duplicate) => `${formatNumber(duplicate.amount)} ${duplicate.currency}`,
    },
    {
      id: "actions",
      header: t.actions,
      accessor: () => "",
      cell: (duplicate) => (
        <Button size="sm" onClick={() => onRefund(duplicate)}>
          {t.refundDuplicate}
        </Button>
      ),
    },
  ];
}

/** ADM-27 : paiements en attente anciens, webhooks en échec (rejeu), doublons suspects (remboursement). */
export function ReconciliationPage() {
  const t = useCopy().finance.reconciliation;
  const { data, isLoading, isError, error, refetch } = useReconciliationOverview();
  const { data: tenants } = useTenants();
  const replay = useReplayWebhook();
  const refund = useRefundDuplicate();
  const [refunding, setRefunding] = useState<SuspectedDuplicate | null>(null);
  const tenantName = (id: string) => tenants?.find((tenant) => tenant.id === id)?.name ?? id;

  async function replayOne(failure: WebhookFailure) {
    try {
      const result = await replay.mutateAsync(failure.id);
      toast.success(replayMessage(result.outcome, t));
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  async function confirmRefund() {
    if (!refunding) return;
    try {
      await refund.mutateAsync(refunding.paymentId);
      setRefunding(null);
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  if (isError) return <ErrorBanner title={t.loadError} error={error} onRetry={() => void refetch()} />;

  const empty = <EmptyState icon={CheckCircle2} message={t.empty} />;
  return (
    <div className="flex flex-col gap-6">
      <Section
        title={t.pendingTitle}
        hint={t.pendingHint}
      >
        <DataTable
          data={data?.stalePendingPayments}
          columns={pendingColumns(tenantName, t)}
          getRowId={(payment) => payment.id}
          isLoading={isLoading}
          title={t.pendingTable}
          stateKey="reconciliation-pending"
          emptyState={empty}
        />
      </Section>
      <Section
        title={t.webhooksTitle}
        hint={t.webhooksHint}
      >
        <DataTable
          data={data?.webhookFailures}
          columns={webhookColumns((failure) => void replayOne(failure), replay.isPending ? (replay.variables ?? null) : null, t)}
          getRowId={(failure) => failure.id}
          isLoading={isLoading}
          title={t.webhooksTable}
          stateKey="reconciliation-webhooks"
          emptyState={empty}
        />
      </Section>
      <Section
        title={t.duplicatesTitle}
        hint={t.duplicatesHint}
      >
        <DataTable
          data={data?.suspectedDuplicates}
          columns={duplicateColumns(tenantName, setRefunding, t)}
          getRowId={(duplicate) => duplicate.paymentId}
          isLoading={isLoading}
          title={t.duplicatesTable}
          stateKey="reconciliation-duplicates"
          emptyState={empty}
        />
      </Section>
      <ConfirmDialog
        open={refunding !== null}
        onOpenChange={(open) => !open && setRefunding(null)}
        title={t.confirmTitle}
        description={
          refunding
            ? fmt(t.confirmText, { amount: `${formatNumber(refunding.amount)} ${refunding.currency}` })
            : ""
        }
        confirmLabel={t.confirmLabel}
        isPending={refund.isPending}
        onConfirm={() => void confirmRefund()}
      />
    </div>
  );
}
