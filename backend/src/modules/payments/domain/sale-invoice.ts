import type { EInvoiceStatus } from "./einvoice";
import type { VatMode } from "./tax";

/** Facture de VENTE DE FORMATION, émise à l'apprenant au nom de l'entreprise vendeuse à la confirmation du paiement. */
export interface SaleInvoice {
  id: string;
  tenantId: string;
  paymentId: string;
  enrollmentId: string | null;
  buyerUserId: string | null;
  /** Année civile (UTC) de la séquence et numéro dans l'année : sans trou par entreprise et par année. */
  year: number;
  sequence: number;
  number: string;
  issuedAt: Date;
  currency: string;
  netAmount: number;
  vatAmount: number;
  vatRateBp: number;
  vatMode: VatMode;
  vatLegalNote: string | null;
  totalAmount: number;
  description: string;
  sellerName: string;
  sellerTaxId: string | null;
  sellerRccm: string | null;
  sellerAddress: string | null;
  buyerName: string;
  buyerEmail: string | null;
  buyerTaxId: string | null;
  buyerAddress: string | null;
  einvoiceStatus: EInvoiceStatus;
  einvoiceReference: string | null;
  einvoiceError: string | null;
  einvoiceAttempts: number;
  einvoiceNextAttemptAt: Date | null;
}

/** Données figées à l'émission (le numéro et la séquence sont attribués par le dépôt, dans la même transaction). */
export type NewSaleInvoice = Omit<
  SaleInvoice,
  | "id"
  | "number"
  | "year"
  | "sequence"
  | "einvoiceReference"
  | "einvoiceError"
  | "einvoiceAttempts"
  | "einvoiceNextAttemptAt"
>;

/** FV-2026-000042 : le préfixe distingue les ventes de formation des factures d'abonnement (FAC-). */
export function buildSaleInvoiceNumber(year: number, sequence: number): string {
  return `FV-${year}-${String(sequence).padStart(6, "0")}`;
}

/** Seuls les paiements de formation rattachés à une inscription donnent lieu à une facture de vente. */
export function isSaleInvoiceable(payment: { type: string; enrollmentId: string | null }): boolean {
  return payment.type === "COURSE_ENROLLMENT" && payment.enrollmentId !== null;
}
