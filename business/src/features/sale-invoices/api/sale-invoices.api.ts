import { saleInvoiceSchema } from "../schemas/sale-invoice.schema";
import type { SaleInvoice } from "../schemas/sale-invoice.schema";

import { apiClient } from "@/lib/api-client";

/** GET /business/billing/sales-invoices - factures émises pour les ventes de formations. */
export async function fetchSaleInvoices(): Promise<SaleInvoice[]> {
  return saleInvoiceSchema
    .array()
    .parse(await apiClient.get<unknown[]>("/business/billing/sales-invoices"));
}

/** URL de téléchargement du PDF, servie par le proxy (le cookie httpOnly suffit). */
export function saleInvoicePdfUrl(invoiceId: string): string {
  return `/api/backend/business/billing/sales-invoices/${encodeURIComponent(invoiceId)}/pdf`;
}
