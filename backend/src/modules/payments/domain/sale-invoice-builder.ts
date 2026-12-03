import type { NewSaleInvoice } from "./sale-invoice";
import type { SaleInvoiceContext } from "./sale-invoice.ports";
import { breakdownFromCharged, resolveVatRateBp } from "./tax";
import type { TaxSettings } from "./tax";

/**
 * Données figées d'une facture de vente à partir du contexte d'un paiement confirmé. Fonction pure, partagée par
 * l'émission à la confirmation du paiement et par la rétro-émission : une seule règle de calcul.
 * Le montant encaissé est toujours TTC. En régime HT il valait prix + TVA au paiement ; la décomposition retrouve
 * exactement le prix affiché (voir `breakdownFromCharged`).
 */
export function buildNewSaleInvoice(
  ctx: SaleInvoiceContext,
  tax: TaxSettings,
  einvoiceEnabled: boolean,
): NewSaleInvoice {
  const rateBp = resolveVatRateBp(tax, ctx.tenantCountry);
  const vat = breakdownFromCharged(ctx.amount, rateBp, tax.mode);
  return {
    tenantId: ctx.tenantId,
    paymentId: ctx.paymentId,
    enrollmentId: ctx.enrollmentId,
    buyerUserId: ctx.buyerUserId,
    issuedAt: ctx.paidAt,
    currency: ctx.currency,
    netAmount: vat.net,
    vatAmount: vat.vat,
    vatRateBp: vat.rateBp,
    vatMode: vat.mode,
    vatLegalNote: tax.legalNote.trim() || null,
    totalAmount: vat.gross,
    description: `Formation : ${ctx.courseTitle}`,
    sellerName: ctx.sellerName,
    sellerTaxId: ctx.sellerTaxId,
    sellerRccm: ctx.sellerRccm,
    sellerAddress: ctx.sellerAddress,
    buyerName: ctx.buyerName,
    buyerEmail: ctx.buyerEmail,
    buyerTaxId: ctx.buyerTaxId,
    buyerAddress: ctx.buyerAddress,
    einvoiceStatus: einvoiceEnabled ? "PENDING" : "NOT_TRANSMITTED",
  };
}
