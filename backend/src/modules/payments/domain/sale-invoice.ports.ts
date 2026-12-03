import type { ComplianceSettingChange, StoredSettingRow } from "./compliance-settings";
import type { EInvoiceTransition } from "./einvoice";
import type { NewSaleInvoice, SaleInvoice } from "./sale-invoice";

export interface SaleInvoiceRepositoryPort {
  /**
   * Émet la facture d'un paiement dans UNE transaction avec l'incrément du compteur (aucun trou). Idempotent : si le
   * paiement a déjà une facture, elle est renvoyée avec `created: false` et le compteur n'avance pas.
   */
  issue(input: NewSaleInvoice): Promise<{ invoice: SaleInvoice; created: boolean }>;
  findByPaymentId(paymentId: string): Promise<SaleInvoice | null>;
  findByIdForTenant(tenantId: string, invoiceId: string): Promise<SaleInvoice | null>;
  findByIdForBuyer(userId: string, invoiceId: string): Promise<SaleInvoice | null>;
  listForTenant(tenantId: string, limit: number): Promise<SaleInvoice[]>;
  listForBuyer(userId: string): Promise<SaleInvoice[]>;
  /** Factures PENDING dont l'échéance de transmission est atteinte, les plus anciennes d'abord. */
  listDueForTransmission(now: Date, limit: number): Promise<SaleInvoice[]>;
  saveTransmission(invoiceId: string, transition: EInvoiceTransition): Promise<void>;
  /** Reprise manuelle : remet une facture REJECTED en PENDING (compteur remis à zéro). Faux si elle n'est pas REJECTED. */
  requeue(invoiceId: string, now: Date): Promise<boolean>;
  countByEInvoiceStatus(): Promise<Record<string, number>>;
  listByEInvoiceStatus(status: string, limit: number): Promise<SaleInvoice[]>;
}

export const SALE_INVOICE_REPOSITORY = Symbol("SALE_INVOICE_REPOSITORY");

/** Tout ce qu'il faut savoir d'un paiement de formation pour l'émission de sa facture. */
export interface SaleInvoiceContext {
  tenantId: string;
  paymentId: string;
  enrollmentId: string;
  buyerUserId: string | null;
  amount: number;
  currency: string;
  paidAt: Date;
  courseTitle: string;
  tenantCountry: string;
  sellerName: string;
  sellerTaxId: string | null;
  sellerRccm: string | null;
  sellerAddress: string | null;
  buyerName: string;
  buyerEmail: string | null;
  /** Profil de facturation facultatif de l'apprenant (raison sociale, NIF, adresse) : repris sur la facture. */
  buyerTaxId: string | null;
  buyerAddress: string | null;
}

export interface SaleInvoiceContextPort {
  load(paymentId: string): Promise<SaleInvoiceContext | null>;
}

export const SALE_INVOICE_CONTEXT = Symbol("SALE_INVOICE_CONTEXT");

export interface SaleInvoicePdfRendererPort {
  render(invoice: SaleInvoice): Promise<Buffer>;
}

export const SALE_INVOICE_PDF_RENDERER = Symbol("SALE_INVOICE_PDF_RENDERER");

export interface ComplianceSettingsRepositoryPort {
  listRows(): Promise<StoredSettingRow[]>;
  append(
    changes: ComplianceSettingChange[],
    effectiveFrom: Date,
    changedByUserId: string | null,
  ): Promise<void>;
}

export const COMPLIANCE_SETTINGS_REPOSITORY = Symbol("COMPLIANCE_SETTINGS_REPOSITORY");

/** Contexte d'un remboursement pour les contrôles automatiques (lu en lot, une requête par lot). */
export interface RefundAdviceContext {
  paymentStatus: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  paymentAmount: number;
  /** Somme des autres demandes acceptées ou remboursées sur le même paiement. */
  alreadyRefundedAmount: number;
  learnerRefundsLast12Months: number;
}

export interface RefundAdviceContextPort {
  /** `requests` : demandes à évaluer ; renvoie le contexte par identifiant de demande. */
  loadMany(
    requests: ReadonlyArray<{ id: string; paymentId: string; learnerUserId: string | null }>,
    now: Date,
  ): Promise<Map<string, RefundAdviceContext>>;
}

export const REFUND_ADVICE_CONTEXT = Symbol("REFUND_ADVICE_CONTEXT");
