import { Inject, Injectable, Logger } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import { applySubmissionResult, EINVOICE_PORT } from "../domain/einvoice";
import type { EInvoicePayload, EInvoicePort } from "../domain/einvoice";
import type { SaleCreditNote } from "../domain/sale-credit-note";
import { SALE_CREDIT_NOTE_REPOSITORY } from "../domain/sale-credit-note.ports";
import type { SaleCreditNoteRepositoryPort } from "../domain/sale-credit-note.ports";
import type { SaleInvoice } from "../domain/sale-invoice";
import { SALE_INVOICE_REPOSITORY } from "../domain/sale-invoice.ports";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";

export interface TransmissionReport {
  enabled: boolean;
  attempted: number;
  accepted: number;
  rejected: number;
  retried: number;
}

const BATCH_SIZE = 50;

export function toEInvoicePayload(invoice: SaleInvoice): EInvoicePayload {
  return {
    invoiceNumber: invoice.number,
    issuedAt: invoice.issuedAt,
    currency: invoice.currency,
    netAmount: invoice.netAmount,
    vatAmount: invoice.vatAmount,
    vatRateBp: invoice.vatRateBp,
    totalAmount: invoice.totalAmount,
    description: invoice.description,
    seller: {
      name: invoice.sellerName,
      taxId: invoice.sellerTaxId,
      rccm: invoice.sellerRccm,
      address: invoice.sellerAddress,
    },
    buyer: {
      name: invoice.buyerName,
      taxId: invoice.buyerTaxId,
      rccm: null,
      address: invoice.buyerAddress,
    },
  };
}

/** Un avoir est transmis avec les identités de sa facture d'origine, en montants positifs et avec le numéro d'origine. */
export function toCreditNotePayload(note: SaleCreditNote, invoice: SaleInvoice): EInvoicePayload {
  return {
    ...toEInvoicePayload(invoice),
    documentType: "CREDIT_NOTE",
    originalInvoiceNumber: note.invoiceNumber,
    invoiceNumber: note.number,
    issuedAt: note.issuedAt,
    currency: note.currency,
    netAmount: note.netAmount,
    vatAmount: note.vatAmount,
    vatRateBp: note.vatRateBp,
    totalAmount: note.totalAmount,
    description: `Avoir sur la facture ${note.invoiceNumber}`,
  };
}

/**
 * File de transmission des factures électroniques : reprend les factures PENDING échues, une par une (une panne sur
 * une facture n'arrête pas les autres), avec reprise exponentielle. Sans adaptateur actif, ne fait rien.
 */
@Injectable()
export class TransmitDueEInvoicesUseCase {
  private readonly logger = new Logger(TransmitDueEInvoicesUseCase.name);

  constructor(
    @Inject(SALE_INVOICE_REPOSITORY) private readonly repository: SaleInvoiceRepositoryPort,
    @Inject(SALE_CREDIT_NOTE_REPOSITORY) private readonly creditNotes: SaleCreditNoteRepositoryPort,
    @Inject(EINVOICE_PORT) private readonly einvoice: EInvoicePort,
  ) {}

  async execute(now: Date = new Date()): Promise<TransmissionReport> {
    const report: TransmissionReport = {
      enabled: this.einvoice.isEnabled(),
      attempted: 0,
      accepted: 0,
      rejected: 0,
      retried: 0,
    };
    if (!report.enabled) return report;

    const record = (status: string): void => {
      if (status === "ACCEPTED") report.accepted += 1;
      else if (status === "REJECTED") report.rejected += 1;
      else report.retried += 1;
    };

    const due = await this.repository.listDueForTransmission(now, BATCH_SIZE);
    for (const invoice of due) {
      report.attempted += 1;
      const submission = await this.einvoice
        .submit(toEInvoicePayload(invoice))
        .catch((error: unknown) => ({ outcome: "RETRY" as const, reason: String(error) }));
      const transition = applySubmissionResult(invoice.einvoiceAttempts, submission, now);
      await this.repository.saveTransmission(invoice.id, transition);
      record(transition.status);
    }

    // Les avoirs suivent la même file, avec la même reprise exponentielle.
    const dueNotes = await this.creditNotes.listDueForTransmission(now, BATCH_SIZE);
    for (const note of dueNotes) {
      report.attempted += 1;
      const invoice = await this.repository.findByPaymentId(note.paymentId);
      const submission = invoice
        ? await this.einvoice
            .submit(toCreditNotePayload(note, invoice))
            .catch((error: unknown) => ({ outcome: "RETRY" as const, reason: String(error) }))
        : { outcome: "REJECTED" as const, reason: "Facture d'origine introuvable." };
      const transition = applySubmissionResult(note.einvoiceAttempts, submission, now);
      await this.creditNotes.saveTransmission(note.id, transition);
      record(transition.status);
    }
    if (report.attempted > 0)
      this.logger.log(`Facturation électronique : ${JSON.stringify(report)}`);
    return report;
  }
}

/** Admin : suivi par statut et reprise manuelle d'une facture rejetée ou abandonnée. */
@Injectable()
export class EInvoiceAdminUseCase {
  constructor(
    @Inject(SALE_INVOICE_REPOSITORY) private readonly repository: SaleInvoiceRepositoryPort,
    @Inject(SALE_CREDIT_NOTE_REPOSITORY) private readonly creditNotes: SaleCreditNoteRepositoryPort,
    @Inject(EINVOICE_PORT) private readonly einvoice: EInvoicePort,
  ) {}

  /** Compteurs par statut : factures et avoirs additionnés. */
  async overview(): Promise<{ enabled: boolean; counts: Record<string, number> }> {
    const [invoiceCounts, noteCounts] = await Promise.all([
      this.repository.countByEInvoiceStatus(),
      this.creditNotes.countByEInvoiceStatus(),
    ]);
    const counts: Record<string, number> = { ...invoiceCounts };
    for (const [status, count] of Object.entries(noteCounts)) {
      counts[status] = (counts[status] ?? 0) + count;
    }
    return { enabled: this.einvoice.isEnabled(), counts };
  }

  list(status: string, limit = 100): Promise<SaleInvoice[]> {
    return this.repository.listByEInvoiceStatus(status, limit);
  }

  listCreditNotes(status: string, limit = 100): Promise<SaleCreditNote[]> {
    return this.creditNotes.listByEInvoiceStatus(status, limit);
  }

  /** Reprise manuelle d'un document rejeté ou abandonné : facture d'abord, puis avoir (les identifiants sont uniques). */
  async retransmit(documentId: string, now: Date = new Date()): Promise<void> {
    if (await this.repository.requeue(documentId, now)) return;
    if (await this.creditNotes.requeue(documentId, now)) return;
    throw new NotFoundDomainError(`Document rejeté introuvable: ${documentId}`);
  }
}
