"use client";

import { Download, Receipt } from "lucide-react";

import { saleInvoicePdfUrl } from "../api/sale-invoices.api";
import { useSaleInvoices } from "../hooks/useSaleInvoices";
import { E_INVOICE_STATUS_LABELS, formatVatRate } from "../schemas/sale-invoice.schema";
import type { EInvoiceStatus, SaleInvoice } from "../schemas/sale-invoice.schema";

import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Badge } from "@/components/ui/badge";
import type { BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatAmount, formatDate } from "@/lib/format";

const E_INVOICE_VARIANTS: Record<EInvoiceStatus, BadgeProps["variant"]> = {
  NOT_TRANSMITTED: "secondary",
  PENDING: "warning",
  ACCEPTED: "success",
  REJECTED: "danger",
};

const COLUMNS: DataTableColumn<SaleInvoice>[] = [
  {
    id: "issuedAt",
    header: "Date",
    accessor: (invoice) => invoice.issuedAt,
    cell: (invoice) => (
      <span className="text-muted-foreground">{formatDate(invoice.issuedAt)}</span>
    ),
    mobile: "secondary",
  },
  {
    id: "number",
    header: "Facture",
    accessor: (invoice) => invoice.number,
    exportValue: (invoice) => invoice.number,
    cell: (invoice) => <span className="font-medium">{invoice.number}</span>,
    mobile: "primary",
  },
  {
    id: "buyer",
    header: "Acheteur",
    accessor: (invoice) => invoice.buyerName,
    exportValue: (invoice) => invoice.buyerName,
    cell: (invoice) => invoice.buyerName,
  },
  {
    id: "description",
    header: "Formation",
    accessor: (invoice) => invoice.description,
    exportValue: (invoice) => invoice.description,
    cell: (invoice) => invoice.description,
  },
  {
    id: "net",
    header: "HT",
    accessor: (invoice) => invoice.netAmount,
    exportValue: (invoice) => invoice.netAmount,
    cell: (invoice) => formatAmount(invoice.netAmount, invoice.currency),
  },
  {
    id: "vat",
    header: "TVA",
    accessor: (invoice) => invoice.vatAmount,
    exportValue: (invoice) => invoice.vatAmount,
    cell: (invoice) =>
      invoice.vatRateBp === 0
        ? "Non applicable"
        : `${formatAmount(invoice.vatAmount, invoice.currency)} (${formatVatRate(invoice.vatRateBp)})`,
  },
  {
    id: "total",
    header: "TTC",
    accessor: (invoice) => invoice.totalAmount,
    exportValue: (invoice) => invoice.totalAmount,
    cell: (invoice) => (
      <span className="font-medium">{formatAmount(invoice.totalAmount, invoice.currency)}</span>
    ),
  },
  {
    id: "einvoice",
    header: "Facturation électronique",
    accessor: (invoice) => E_INVOICE_STATUS_LABELS[invoice.einvoiceStatus],
    exportValue: (invoice) => E_INVOICE_STATUS_LABELS[invoice.einvoiceStatus],
    cell: (invoice) => (
      <Badge variant={E_INVOICE_VARIANTS[invoice.einvoiceStatus]}>
        {E_INVOICE_STATUS_LABELS[invoice.einvoiceStatus]}
      </Badge>
    ),
  },
  {
    id: "pdf",
    header: "PDF",
    accessor: () => "",
    cell: (invoice) => (
      <Button asChild variant="outline" size="sm">
        <a
          href={saleInvoicePdfUrl(invoice.id)}
          download
          aria-label={`Télécharger la facture ${invoice.number}`}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          PDF
        </a>
      </Button>
    ),
  },
];

/** Factures émises à vos apprenants pour les ventes de formations (numérotation continue par année). */
export function SaleInvoiceHistory() {
  const { data, isLoading, isError, error, refetch } = useSaleInvoices();

  return (
    <section className="flex flex-col gap-3" aria-labelledby="sale-invoices-title">
      <div>
        <h2 id="sale-invoices-title" className="text-lg font-semibold">
          Factures de vente de formations
        </h2>
        <p className="text-muted-foreground text-sm">
          Émises automatiquement à l&apos;apprenant à la confirmation de son paiement. La raison
          sociale, le NIF et le RCCM imprimés viennent de vos informations légales (Paramètres).
        </p>
      </div>
      <DataTable
        data={data}
        columns={COLUMNS}
        getRowId={(invoice) => invoice.id}
        isLoading={isLoading}
        error={isError ? error : undefined}
        onRetry={() => void refetch()}
        title="factures de vente"
        stateKey="sale-invoices"
        searchPlaceholder="Rechercher une facture…"
        initialSort={{ columnId: "issuedAt", direction: "desc" }}
        emptyState={
          <EmptyState icon={Receipt} message="Aucune vente de formation facturée pour le moment." />
        }
      />
    </section>
  );
}
