import type { EInvoiceStatus } from "./einvoice";
import type { SaleInvoice } from "./sale-invoice";
import { breakdownFromCharged } from "./tax";

/** Avoir (note de crédit) émis quand un remboursement de vente de formation est exécuté, en totalité ou en partie. */
export interface SaleCreditNote {
  id: string;
  tenantId: string;
  invoiceId: string;
  /** Numéro de la facture d'origine (FV-...), figé sur l'avoir. */
  invoiceNumber: string;
  paymentId: string;
  buyerUserId: string | null;
  /** Année civile (UTC) et rang dans l'année : séquence sans trou par entreprise et par année, distincte des factures. */
  year: number;
  sequence: number;
  number: string;
  issuedAt: Date;
  currency: string;
  /** Montants positifs : ce qui est crédité à l'acheteur. */
  netAmount: number;
  vatAmount: number;
  vatRateBp: number;
  totalAmount: number;
  reason: string | null;
  einvoiceStatus: EInvoiceStatus;
  einvoiceReference: string | null;
  einvoiceError: string | null;
  einvoiceAttempts: number;
  einvoiceNextAttemptAt: Date | null;
}

export type NewSaleCreditNote = Omit<
  SaleCreditNote,
  | "id"
  | "number"
  | "year"
  | "sequence"
  | "einvoiceReference"
  | "einvoiceError"
  | "einvoiceAttempts"
  | "einvoiceNextAttemptAt"
>;

/** AV-2026-000007 : le préfixe distingue les avoirs des factures de vente (FV-) et d'abonnement (FAC-). */
export function buildSaleCreditNoteNumber(year: number, sequence: number): string {
  return `AV-${year}-${String(sequence).padStart(6, "0")}`;
}

export interface CreditedTotals {
  net: number;
  vat: number;
  total: number;
}

export const NO_CREDIT: CreditedTotals = { net: 0, vat: 0, total: 0 };

/** Somme des avoirs déjà émis pour une facture. */
export function sumCredited(
  notes: ReadonlyArray<Pick<SaleCreditNote, "netAmount" | "vatAmount" | "totalAmount">>,
): CreditedTotals {
  return notes.reduce<CreditedTotals>(
    (acc, note) => ({
      net: acc.net + note.netAmount,
      vat: acc.vat + note.vatAmount,
      total: acc.total + note.totalAmount,
    }),
    NO_CREDIT,
  );
}

export type CreditNoteComputation =
  | { ok: true; net: number; vat: number; total: number }
  | { ok: false; reason: "INVALID_AMOUNT" | "EXCEEDS_INVOICE" };

/**
 * Montants d'un avoir pour un remboursement TTC. Le taux de TVA est celui figé sur la facture. Le dernier avoir qui
 * solde la facture reprend exactement le reliquat HT et TVA (aucun écart d'arrondi cumulé) ; sinon la TVA est extraite
 * du TTC remboursé. Refuse un montant non entier, nul ou qui ferait dépasser la facture (plafond cumulé).
 */
export function computeCreditNote(
  invoice: Pick<SaleInvoice, "netAmount" | "vatAmount" | "totalAmount" | "vatRateBp">,
  alreadyCredited: CreditedTotals,
  refundedAmount: number,
): CreditNoteComputation {
  if (!Number.isInteger(refundedAmount) || refundedAmount <= 0)
    return { ok: false, reason: "INVALID_AMOUNT" };
  if (alreadyCredited.total + refundedAmount > invoice.totalAmount)
    return { ok: false, reason: "EXCEEDS_INVOICE" };

  if (alreadyCredited.total + refundedAmount === invoice.totalAmount) {
    return {
      ok: true,
      net: invoice.netAmount - alreadyCredited.net,
      vat: invoice.vatAmount - alreadyCredited.vat,
      total: refundedAmount,
    };
  }
  const split = breakdownFromCharged(refundedAmount, invoice.vatRateBp, "INCLUSIVE");
  // Garde-fou : un arrondi ne doit jamais faire dépasser le HT ou la TVA restant à créditer.
  const vat = Math.min(split.vat, invoice.vatAmount - alreadyCredited.vat);
  return { ok: true, net: refundedAmount - vat, vat, total: refundedAmount };
}
