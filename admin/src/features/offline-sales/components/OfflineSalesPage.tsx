"use client";

import { HandCoins } from "lucide-react";
import { useState } from "react";

import { useOfflineSales } from "../hooks/useOfflineSales";
import {
  OFFLINE_SALE_STATUS_LABELS,
  offlineSaleStatusSchema,
} from "../schemas/offline-sales.schema";
import type { OfflineSaleRow, OfflineSaleStatus } from "../schemas/offline-sales.schema";

import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { formatAmount, formatDateTime } from "@/lib/format";

const PERIODS = [
  { days: 7, label: "7 derniers jours" },
  { days: 30, label: "30 derniers jours" },
  { days: 90, label: "90 derniers jours" },
  { days: 365, label: "12 derniers mois" },
];

const columns: DataTableColumn<OfflineSaleRow>[] = [
  {
    id: "createdAt",
    header: "Date",
    accessor: (sale) => sale.createdAt,
    exportValue: (sale) => formatDateTime(sale.createdAt),
    cell: (sale) => <span className="text-muted-foreground">{formatDateTime(sale.createdAt)}</span>,
    mobile: "secondary",
  },
  {
    id: "tenant",
    header: "Entreprise",
    accessor: (sale) => sale.tenantName,
    exportValue: (sale) => sale.tenantName,
    cell: (sale) => <span className="font-medium">{sale.tenantName}</span>,
    mobile: "primary",
  },
  {
    id: "course",
    header: "Formation",
    accessor: (sale) => sale.courseTitle,
    exportValue: (sale) => sale.courseTitle,
    cell: (sale) => sale.courseTitle,
  },
  {
    id: "learner",
    header: "Apprenant",
    accessor: (sale) => sale.learnerEmail,
    exportValue: (sale) => `${sale.learnerName} <${sale.learnerEmail}>`,
    cell: (sale) => (
      <div className="flex flex-col">
        <span>{sale.learnerName}</span>
        <span className="text-muted-foreground text-xs">{sale.learnerEmail}</span>
      </div>
    ),
  },
  {
    id: "reference",
    header: "Référence",
    accessor: (sale) => sale.reference ?? "",
    exportValue: (sale) => sale.reference ?? "",
    cell: (sale) => <span className="font-mono text-xs">{sale.reference ?? "-"}</span>,
    mobile: "hidden",
  },
  {
    id: "amount",
    header: "Montant déclaré",
    accessor: (sale) => sale.declaredAmount,
    exportValue: (sale) => `${sale.declaredAmount} ${sale.currency}`,
    cell: (sale) => (
      <span className="tabular-nums">{formatAmount(sale.declaredAmount, sale.currency)}</span>
    ),
    align: "right",
  },
  {
    id: "status",
    header: "Statut",
    accessor: (sale) => sale.status,
    exportValue: (sale) => OFFLINE_SALE_STATUS_LABELS[sale.status],
    cell: (sale) => (
      <div className="flex flex-col">
        <span>{OFFLINE_SALE_STATUS_LABELS[sale.status]}</span>
        {sale.refusalReason && (
          <span className="text-muted-foreground text-xs">{sale.refusalReason}</span>
        )}
      </div>
    ),
  },
];

/** ADM-25 : registre des ventes hors plateforme, toutes entreprises. Export CSV/Excel/PDF fourni par le tableau. */
export function OfflineSalesPage() {
  const [days, setDays] = useState(30);
  const [status, setStatus] = useState<OfflineSaleStatus | "">("");
  const { data, isLoading, isError, error, refetch } = useOfflineSales({ days, status });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          Période
          <select
            className="bg-background h-9 rounded-md border px-2"
            value={days}
            onChange={(event) => setDays(Number(event.target.value))}
          >
            {PERIODS.map((period) => (
              <option key={period.days} value={period.days}>
                {period.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          Statut
          <select
            className="bg-background h-9 rounded-md border px-2"
            value={status}
            onChange={(event) => setStatus(event.target.value as OfflineSaleStatus | "")}
          >
            <option value="">Tous</option>
            {offlineSaleStatusSchema.options.map((option) => (
              <option key={option} value={option}>
                {OFFLINE_SALE_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {data && data.totals.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.totals.map((total) => (
            <Card key={total.currency}>
              <CardContent className="flex flex-col gap-1 p-4 text-sm">
                <p className="text-muted-foreground text-xs uppercase">{total.currency}</p>
                <p>
                  Confirmé : <strong>{formatAmount(total.confirmedAmount, total.currency)}</strong>{" "}
                  ({total.confirmedCount})
                </p>
                <p>
                  En attente : <strong>{formatAmount(total.pendingAmount, total.currency)}</strong>{" "}
                  ({total.pendingCount})
                </p>
                <p className="text-muted-foreground">Refusées : {total.refusedCount}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <DataTable
        data={data?.rows}
        columns={columns}
        getRowId={(sale) => sale.enrollmentId}
        isLoading={isLoading}
        error={isError ? error : undefined}
        onRetry={() => void refetch()}
        errorTitle="Impossible de charger le registre."
        title="ventes-hors-plateforme"
        searchPlaceholder="Rechercher une entreprise, une formation, un apprenant…"
        stateKey="offline-sales"
        emptyState={
          <EmptyState icon={HandCoins} message="Aucune vente hors plateforme sur cette période." />
        }
      />
      {data && data.rows.length >= 500 && (
        <p className="text-muted-foreground text-xs">
          Affichage limité aux 500 ventes les plus récentes : réduisez la période ou filtrez par
          statut.
        </p>
      )}
    </div>
  );
}
