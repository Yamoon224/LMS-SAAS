import type { EInvoiceTransition } from "./einvoice";
import type { CreditedTotals, NewSaleCreditNote, SaleCreditNote } from "./sale-credit-note";
import type { SaleInvoice } from "./sale-invoice";

export interface SaleCreditNoteRepositoryPort {
  /**
   * Émet un avoir dans UNE transaction : verrou par facture, lecture des avoirs déjà émis, calcul par `build`, puis
   * incrément du compteur et création (aucun trou de numérotation). `build` renvoie null pour refuser (plafond dépassé,
   * montant invalide) : rien n'est créé et le compteur n'avance pas.
   */
  issue(
    invoice: Pick<SaleInvoice, "id" | "tenantId">,
    build: (credited: CreditedTotals) => NewSaleCreditNote | null,
  ): Promise<SaleCreditNote | null>;
  findByIdForTenant(tenantId: string, noteId: string): Promise<SaleCreditNote | null>;
  findByIdForBuyer(userId: string, noteId: string): Promise<SaleCreditNote | null>;
  listForTenant(tenantId: string, limit: number): Promise<SaleCreditNote[]>;
  listForBuyer(userId: string): Promise<SaleCreditNote[]>;
  listDueForTransmission(now: Date, limit: number): Promise<SaleCreditNote[]>;
  saveTransmission(noteId: string, transition: EInvoiceTransition): Promise<void>;
  requeue(noteId: string, now: Date): Promise<boolean>;
  countByEInvoiceStatus(): Promise<Record<string, number>>;
  listByEInvoiceStatus(status: string, limit: number): Promise<SaleCreditNote[]>;
}

export const SALE_CREDIT_NOTE_REPOSITORY = Symbol("SALE_CREDIT_NOTE_REPOSITORY");

export interface SaleCreditNotePdfRendererPort {
  render(note: SaleCreditNote, invoice: SaleInvoice): Promise<Buffer>;
}

export const SALE_CREDIT_NOTE_PDF_RENDERER = Symbol("SALE_CREDIT_NOTE_PDF_RENDERER");
