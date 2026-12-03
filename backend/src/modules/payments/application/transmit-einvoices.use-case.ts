import { Inject, Injectable, Logger } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import { applySubmissionResult, EINVOICE_PORT } from "../domain/einvoice";
import type { EInvoicePayload, EInvoicePort } from "../domain/einvoice";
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
    buyer: { name: invoice.buyerName, taxId: invoice.buyerTaxId, rccm: null, address: null },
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

    const due = await this.repository.listDueForTransmission(now, BATCH_SIZE);
    for (const invoice of due) {
      report.attempted += 1;
      const submission = await this.einvoice
        .submit(toEInvoicePayload(invoice))
        .catch((error: unknown) => ({ outcome: "RETRY" as const, reason: String(error) }));
      const transition = applySubmissionResult(invoice.einvoiceAttempts, submission, now);
      await this.repository.saveTransmission(invoice.id, transition);
      if (transition.status === "ACCEPTED") report.accepted += 1;
      else if (transition.status === "REJECTED") report.rejected += 1;
      else report.retried += 1;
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
    @Inject(EINVOICE_PORT) private readonly einvoice: EInvoicePort,
  ) {}

  async overview(): Promise<{ enabled: boolean; counts: Record<string, number> }> {
    return {
      enabled: this.einvoice.isEnabled(),
      counts: await this.repository.countByEInvoiceStatus(),
    };
  }

  list(status: string, limit = 100): Promise<SaleInvoice[]> {
    return this.repository.listByEInvoiceStatus(status, limit);
  }

  async retransmit(invoiceId: string, now: Date = new Date()): Promise<void> {
    const requeued = await this.repository.requeue(invoiceId, now);
    if (!requeued) throw new NotFoundDomainError(`Facture rejetée introuvable: ${invoiceId}`);
  }
}
