import type { SaleCreditNote } from "../domain/sale-credit-note";
import type { SaleInvoice } from "../domain/sale-invoice";

/** Vue d'une facture de vente : jamais d'identifiant de fournisseur de paiement ni de données brutes. */
export function toSaleInvoiceResponse(invoice: SaleInvoice) {
  return {
    id: invoice.id,
    paymentId: invoice.paymentId,
    number: invoice.number,
    issuedAt: invoice.issuedAt,
    description: invoice.description,
    currency: invoice.currency,
    netAmount: invoice.netAmount,
    vatAmount: invoice.vatAmount,
    vatRateBp: invoice.vatRateBp,
    totalAmount: invoice.totalAmount,
    sellerName: invoice.sellerName,
    buyerName: invoice.buyerName,
    einvoiceStatus: invoice.einvoiceStatus,
  };
}

/** Vue Admin : ajoute le détail de transmission électronique (référence, erreur, tentatives). */
export function toAdminSaleInvoiceResponse(invoice: SaleInvoice) {
  return {
    ...toSaleInvoiceResponse(invoice),
    tenantId: invoice.tenantId,
    sellerTaxId: invoice.sellerTaxId,
    sellerRccm: invoice.sellerRccm,
    einvoiceReference: invoice.einvoiceReference,
    einvoiceError: invoice.einvoiceError,
    einvoiceAttempts: invoice.einvoiceAttempts,
    einvoiceNextAttemptAt: invoice.einvoiceNextAttemptAt,
  };
}

/** Vue d'un avoir : rattaché à sa facture d'origine par son numéro, montants positifs (crédités à l'acheteur). */
export function toSaleCreditNoteResponse(note: SaleCreditNote) {
  return {
    id: note.id,
    invoiceId: note.invoiceId,
    invoiceNumber: note.invoiceNumber,
    paymentId: note.paymentId,
    number: note.number,
    issuedAt: note.issuedAt,
    currency: note.currency,
    netAmount: note.netAmount,
    vatAmount: note.vatAmount,
    vatRateBp: note.vatRateBp,
    totalAmount: note.totalAmount,
    reason: note.reason,
    einvoiceStatus: note.einvoiceStatus,
  };
}

/** Vue Admin d'un avoir : ajoute le détail de transmission électronique. */
export function toAdminSaleCreditNoteResponse(note: SaleCreditNote) {
  return {
    ...toSaleCreditNoteResponse(note),
    tenantId: note.tenantId,
    einvoiceReference: note.einvoiceReference,
    einvoiceError: note.einvoiceError,
    einvoiceAttempts: note.einvoiceAttempts,
    einvoiceNextAttemptAt: note.einvoiceNextAttemptAt,
  };
}
