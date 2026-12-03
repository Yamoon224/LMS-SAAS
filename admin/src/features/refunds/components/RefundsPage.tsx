"use client";

import { Undo2 } from "lucide-react";
import { useState } from "react";

import { useExecuteRefund, useRefundsByStatus } from "../hooks/useRefunds";
import { REFUND_STATUS_ORDER } from "../schemas/refund.schema";
import type { RefundRequest, RefundStatus } from "../schemas/refund.schema";

import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Badge } from "@/components/ui/badge";
import type { BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useSession } from "@/features/session/hooks/useSession";
import { useTenants } from "@/features/tenants/hooks/useTenants";
import { formatDate, formatNumber } from "@/lib/format";
import { useCopy } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/format";

const ADVICE_VARIANTS: Record<
  NonNullable<RefundRequest["advice"]>["recommendation"],
  BadgeProps["variant"]
> = {
  APPROUVER: "success",
  REFUSER: "danger",
  REVUE_MANUELLE: "warning",
};

function AdviceCell({ refund }: { refund: RefundRequest }) {
  const t = useCopy().finance.refunds;
  if (!refund.advice) return <span className="text-muted-foreground text-xs">-</span>;
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant={ADVICE_VARIANTS[refund.advice.recommendation]}>
        {t.recommendation[refund.advice.recommendation]}
      </Badge>
      {refund.advice.failedReasons.map((reason) => (
        <span key={reason} className="text-muted-foreground text-xs">
          {reason}
        </span>
      ))}
    </div>
  );
}

function StatusFilter({
  value,
  onChange,
}: {
  value: RefundStatus;
  onChange: (status: RefundStatus) => void;
}) {
  const t = useCopy().finance.refunds;
  return (
    <div role="group" aria-label={t.statusGroup} className="inline-flex flex-wrap gap-1">
      {REFUND_STATUS_ORDER.map((status) => (
        <Button
          key={status}
          type="button"
          size="sm"
          variant={status === value ? "default" : "outline"}
          aria-pressed={status === value}
          onClick={() => onChange(status)}
        >
          {t.status[status]}
        </Button>
      ))}
    </div>
  );
}

/** Suivi des demandes de remboursement et exécution de celles acceptées par l'entreprise (ADM-26). */
export function RefundsPage() {
  const t = useCopy().finance.refunds;
  const [status, setStatus] = useState<RefundStatus>("ACCEPTED");
  const [executing, setExecuting] = useState<RefundRequest | null>(null);
  const { data, isLoading, isError, error, refetch } = useRefundsByStatus(status);
  const { data: tenants } = useTenants();
  const { data: session } = useSession();
  const execute = useExecuteRefund();
  const canExecute =
    status === "ACCEPTED" && (session?.permissions ?? []).includes("payments.refund");
  const tenantName = (id: string) => tenants?.find((tenant) => tenant.id === id)?.name ?? id;

  async function confirmExecute() {
    if (!executing) return;
    try {
      await execute.mutateAsync(executing.id);
      setExecuting(null);
    } catch {
      // toast d'erreur affiché par le MutationCache
    }
  }

  const columns: DataTableColumn<RefundRequest>[] = [
    {
      id: "requestedAt",
      header: t.requestedOn,
      accessor: (refund) => refund.requestedAt,
      exportValue: (refund) => formatDate(refund.requestedAt),
      cell: (refund) => (
        <span className="text-muted-foreground">{formatDate(refund.requestedAt)}</span>
      ),
      mobile: "secondary",
    },
    {
      id: "tenant",
      header: t.tenant,
      accessor: (refund) => tenantName(refund.tenantId),
      exportValue: (refund) => tenantName(refund.tenantId),
      cell: (refund) => tenantName(refund.tenantId),
      mobile: "primary",
    },
    {
      id: "learner",
      header: t.learnerCourse,
      accessor: (refund) => `${refund.learnerName} ${refund.learnerEmail} ${refund.courseTitle}`,
      exportValue: (refund) => `${refund.learnerName} - ${refund.courseTitle}`,
      cell: (refund) => (
        <div className="flex flex-col">
          <span className="font-medium">{refund.learnerName}</span>
          <span className="text-muted-foreground text-xs">{refund.courseTitle}</span>
        </div>
      ),
    },
    {
      id: "amount",
      header: t.amount,
      accessor: (refund) => refund.amount,
      exportValue: (refund) => refund.amount,
      cell: (refund) => `${formatNumber(refund.amount)} ${refund.currency}`,
    },
    {
      id: "note",
      header: t.reasons,
      accessor: (refund) => `${refund.reason ?? ""} ${refund.decisionNote ?? ""}`.trim(),
      exportValue: (refund) => `${refund.reason ?? ""} | ${refund.decisionNote ?? ""}`,
      cell: (refund) => (
        <div className="flex flex-col text-sm">
          <span>{refund.reason ?? "-"}</span>
          {refund.decisionNote && (
            <span className="text-muted-foreground text-xs">
              {fmt(t.companyNote, { note: refund.decisionNote })}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "advice",
      header: t.recommendationColumn,
      accessor: (refund) =>
        refund.advice ? t.recommendation[refund.advice.recommendation] : "",
      exportValue: (refund) =>
        refund.advice
          ? `${t.recommendation[refund.advice.recommendation]} ${refund.advice.failedReasons.join(" ; ")}`.trim()
          : "",
      cell: (refund) => <AdviceCell refund={refund} />,
    },
    {
      id: "actions",
      header: t.actions,
      accessor: () => "",
      cell: (refund) =>
        canExecute ? (
          <Button size="sm" onClick={() => setExecuting(refund)}>
            {t.refund}
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <StatusFilter value={status} onChange={setStatus} />
      <DataTable
        data={data}
        columns={columns}
        getRowId={(refund) => refund.id}
        isLoading={isLoading}
        error={isError ? error : undefined}
        onRetry={() => void refetch()}
        title={t.tableTitle}
        stateKey={`refunds-${status}`}
        searchPlaceholder={t.search}
        initialSort={{ columnId: "requestedAt", direction: "desc" }}
        emptyState={<EmptyState icon={Undo2} message={t.empty} />}
      />
      <ConfirmDialog
        open={executing !== null}
        onOpenChange={(open) => !open && setExecuting(null)}
        title={t.confirmTitle}
        description={
          executing
            ? fmt(t.confirmText, {
                amount: `${formatNumber(executing.amount)} ${executing.currency}`,
                learner: executing.learnerName,
              })
            : ""
        }
        confirmLabel={t.refund}
        isPending={execute.isPending}
        onConfirm={() => void confirmExecute()}
      />
    </div>
  );
}
