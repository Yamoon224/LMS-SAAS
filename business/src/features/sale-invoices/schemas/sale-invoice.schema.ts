import { z } from "zod";

export const eInvoiceStatusSchema = z.enum(["NOT_TRANSMITTED", "PENDING", "ACCEPTED", "REJECTED"]);
export type EInvoiceStatus = z.infer<typeof eInvoiceStatusSchema>;

export const E_INVOICE_STATUS_LABELS: Record<EInvoiceStatus, string> = {
  NOT_TRANSMITTED: "Non transmise",
  PENDING: "En attente",
  ACCEPTED: "Acceptée",
  REJECTED: "Rejetée",
};

/** GET /business/billing/sales-invoices (backend/.../payments/presentation/sale-invoice-response.ts). */
export const saleInvoiceSchema = z.object({
  id: z.string(),
  paymentId: z.string(),
  number: z.string(),
  issuedAt: z.coerce.date(),
  description: z.string(),
  currency: z.string(),
  netAmount: z.number(),
  vatAmount: z.number(),
  vatRateBp: z.number(),
  totalAmount: z.number(),
  sellerName: z.string(),
  buyerName: z.string(),
  einvoiceStatus: eInvoiceStatusSchema,
});
export type SaleInvoice = z.infer<typeof saleInvoiceSchema>;

/** Taux en points de base vers un libellé : 1800 devient « 18 % », 550 devient « 5,5 % ». */
export function formatVatRate(rateBp: number): string {
  const percent = rateBp / 100;
  return `${Number.isInteger(percent) ? percent : String(percent).replace(".", ",")} %`;
}
