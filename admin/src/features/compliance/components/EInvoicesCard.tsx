"use client";

import { Receipt } from "lucide-react";
import { useState } from "react";

import { useEInvoices, useRetransmitEInvoice } from "../hooks/useCompliance";
import { E_INVOICE_STATUS_LABELS } from "../schemas/compliance.schema";
import type { EInvoiceStatus } from "../schemas/compliance.schema";

import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatNumber } from "@/lib/format";

const STATUS_ORDER: EInvoiceStatus[] = ["REJECTED", "PENDING", "NOT_TRANSMITTED", "ACCEPTED"];

/** Suivi de la transmission des factures de vente à l'administration fiscale (échafaudage, non certifié). */
export function EInvoicesCard() {
  const [status, setStatus] = useState<EInvoiceStatus>("REJECTED");
  const { data, isLoading, isError, error, refetch } = useEInvoices(status);
  const retransmit = useRetransmitEInvoice();

  if (isLoading) return <Skeleton className="h-48 w-full" />;
  if (isError || !data) {
    return (
      <ErrorBanner
        title="Impossible de charger les factures électroniques."
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Facturation électronique (DGI)</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="border-border bg-muted/40 text-muted-foreground rounded-lg border p-3 text-sm">
          {data.enabled
            ? "La transmission est active."
            : "La transmission est désactivée : aucun adaptateur officiel n'est branché, les factures restent « non transmises ». Aucune certification n'est revendiquée (voir docs/facturation-electronique.md)."}
        </p>
        <div role="group" aria-label="Statut de transmission" className="flex flex-wrap gap-2">
          {STATUS_ORDER.map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={value === status ? "default" : "outline"}
              aria-pressed={value === status}
              onClick={() => setStatus(value)}
            >
              {E_INVOICE_STATUS_LABELS[value]} ({formatNumber(data.counts[value] ?? 0)})
            </Button>
          ))}
        </div>
        {data.items.length === 0 ? (
          <EmptyState icon={Receipt} message="Aucune facture dans ce statut." />
        ) : (
          <ul className="divide-border divide-y text-sm">
            {data.items.map((invoice) => (
              <li
                key={invoice.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2"
              >
                <div className="flex flex-col">
                  <span className="font-medium">
                    {invoice.number} · {formatNumber(invoice.totalAmount)} {invoice.currency}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {formatDate(invoice.issuedAt)} · {invoice.sellerName} vers {invoice.buyerName}
                  </span>
                  {invoice.einvoiceError && (
                    <span className="text-danger text-xs">
                      {invoice.einvoiceError} ({invoice.einvoiceAttempts} tentative(s))
                    </span>
                  )}
                </div>
                {invoice.einvoiceStatus === "REJECTED" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={retransmit.isPending}
                    onClick={() => retransmit.mutate(invoice.id)}
                  >
                    Retransmettre
                  </Button>
                ) : (
                  <Badge variant="secondary">
                    {E_INVOICE_STATUS_LABELS[invoice.einvoiceStatus]}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
