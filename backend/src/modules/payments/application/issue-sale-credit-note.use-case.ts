import { Inject, Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import { EINVOICE_PORT } from "../domain/einvoice";
import type { EInvoicePort } from "../domain/einvoice";
import { computeCreditNote } from "../domain/sale-credit-note";
import type { SaleCreditNote } from "../domain/sale-credit-note";
import { SALE_CREDIT_NOTE_REPOSITORY } from "../domain/sale-credit-note.ports";
import type { SaleCreditNoteRepositoryPort } from "../domain/sale-credit-note.ports";
import { SALE_INVOICE_REPOSITORY } from "../domain/sale-invoice.ports";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";
import { RefundProcessedEvent } from "../payments.events";

/**
 * Émet l'avoir d'un remboursement exécuté sur une vente de formation. Sans facture de vente pour le paiement
 * (abonnement, crédits IA, vente antérieure à la facturation), il n'y a pas d'avoir : renvoie null. Le plafond cumulé
 * (somme des avoirs <= total de la facture) est vérifié dans la transaction, sous verrou par facture.
 */
@Injectable()
export class IssueSaleCreditNoteUseCase {
  constructor(
    @Inject(SALE_INVOICE_REPOSITORY) private readonly invoices: SaleInvoiceRepositoryPort,
    @Inject(SALE_CREDIT_NOTE_REPOSITORY) private readonly creditNotes: SaleCreditNoteRepositoryPort,
    @Inject(EINVOICE_PORT) private readonly einvoice: EInvoicePort,
  ) {}

  async execute(
    paymentId: string,
    refundedAmount: number,
    reason: string | null = null,
    now: Date = new Date(),
  ): Promise<SaleCreditNote | null> {
    const invoice = await this.invoices.findByPaymentId(paymentId);
    if (!invoice) return null;

    return this.creditNotes.issue(invoice, (credited) => {
      const computed = computeCreditNote(invoice, credited, refundedAmount);
      if (!computed.ok) return null;
      return {
        tenantId: invoice.tenantId,
        invoiceId: invoice.id,
        invoiceNumber: invoice.number,
        paymentId: invoice.paymentId,
        buyerUserId: invoice.buyerUserId,
        issuedAt: now,
        currency: invoice.currency,
        netAmount: computed.net,
        vatAmount: computed.vat,
        vatRateBp: invoice.vatRateBp,
        totalAmount: computed.total,
        reason,
        einvoiceStatus: this.einvoice.isEnabled() ? "PENDING" : "NOT_TRANSMITTED",
      };
    });
  }
}

/** À l'exécution d'un remboursement : émission de l'avoir, sans jamais faire échouer le remboursement déjà versé. */
@Injectable()
export class IssueSaleCreditNoteOnRefundListener {
  private readonly logger = new Logger(IssueSaleCreditNoteOnRefundListener.name);

  constructor(private readonly issueCreditNote: IssueSaleCreditNoteUseCase) {}

  @OnEvent("payment.refund-processed")
  async handle(event: RefundProcessedEvent): Promise<void> {
    try {
      const note = await this.issueCreditNote.execute(event.payment.id, event.refundedAmount);
      if (!note && event.payment.type === "COURSE_ENROLLMENT") {
        this.logger.warn(
          `Aucun avoir émis pour le remboursement de ${event.refundedAmount} sur le paiement ${event.payment.id} (pas de facture ou plafond dépassé).`,
        );
      }
    } catch (error) {
      this.logger.error(`Avoir non émis pour le paiement ${event.payment.id} : ${String(error)}`);
    }
  }
}
