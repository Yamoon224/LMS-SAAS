import { purchaseSchema, saleInvoiceSchema } from "../schemas/purchase.schema";
import type { Purchase, SaleInvoice } from "../schemas/purchase.schema";

import { apiClient } from "@/lib/api-client";

/** GET /public/payments/history - mes achats, en ligne et hors plateforme (PUB-18). */
export async function fetchPurchases(): Promise<Purchase[]> {
  return purchaseSchema.array().parse(await apiClient.get<unknown>("/public/payments/history"));
}

/** GET /public/payments/invoices - mes factures de formation (une par paiement en ligne confirmé). */
export async function fetchMyInvoices(): Promise<SaleInvoice[]> {
  return saleInvoiceSchema.array().parse(await apiClient.get<unknown>("/public/payments/invoices"));
}

/** URL de téléchargement du PDF, servie par le proxy (le cookie httpOnly suffit). */
export function invoicePdfUrl(invoiceId: string): string {
  return `/api/backend/public/payments/invoices/${encodeURIComponent(invoiceId)}/pdf`;
}
