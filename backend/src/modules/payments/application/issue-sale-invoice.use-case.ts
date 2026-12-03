import { Inject, Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import { EINVOICE_PORT } from "../domain/einvoice";
import type { EInvoicePort } from "../domain/einvoice";
import { isSaleInvoiceable } from "../domain/sale-invoice";
import type { SaleInvoice } from "../domain/sale-invoice";
import { SALE_INVOICE_CONTEXT, SALE_INVOICE_REPOSITORY } from "../domain/sale-invoice.ports";
import type {
  SaleInvoiceContextPort,
  SaleInvoiceRepositoryPort,
} from "../domain/sale-invoice.ports";
import { computeVat, resolveVatRateBp } from "../domain/tax";
import { PaymentSucceededEvent } from "../payments.events";

import { GetComplianceSettingsUseCase } from "./compliance-settings.use-cases";

/**
 * Émet la facture de vente d'un paiement de formation confirmé. Idempotent (une facture par paiement) : un rejeu du
 * même événement ne crée ni doublon ni trou de numérotation. La TVA est calculée avec les paramètres en vigueur AU
 * MOMENT de l'émission puis figée sur la facture.
 */
@Injectable()
export class IssueSaleInvoiceUseCase {
  constructor(
    @Inject(SALE_INVOICE_REPOSITORY) private readonly repository: SaleInvoiceRepositoryPort,
    @Inject(SALE_INVOICE_CONTEXT) private readonly context: SaleInvoiceContextPort,
    @Inject(EINVOICE_PORT) private readonly einvoice: EInvoicePort,
    private readonly getSettings: GetComplianceSettingsUseCase,
  ) {}

  /** Renvoie null si le paiement n'est pas une vente de formation (ou introuvable). */
  async execute(paymentId: string, now: Date = new Date()): Promise<SaleInvoice | null> {
    const ctx = await this.context.load(paymentId);
    if (!ctx) return null;

    const { tax } = await this.getSettings.execute(now);
    const rateBp = resolveVatRateBp(tax, ctx.tenantCountry);
    const vat = computeVat(ctx.amount, rateBp, tax.mode);

    const { invoice } = await this.repository.issue({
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
      buyerTaxId: null,
      einvoiceStatus: this.einvoice.isEnabled() ? "PENDING" : "NOT_TRANSMITTED",
    });
    return invoice;
  }
}

/** À la confirmation d'un paiement de formation : émission de la facture, sans jamais bloquer ni faire échouer le paiement. */
@Injectable()
export class IssueSaleInvoiceOnPaymentListener {
  private readonly logger = new Logger(IssueSaleInvoiceOnPaymentListener.name);

  constructor(private readonly issueSaleInvoice: IssueSaleInvoiceUseCase) {}

  @OnEvent("payment.succeeded")
  async handle(event: PaymentSucceededEvent): Promise<void> {
    if (!isSaleInvoiceable({ type: event.payment.type, enrollmentId: event.payment.enrollmentId }))
      return;
    try {
      await this.issueSaleInvoice.execute(event.payment.id);
    } catch (error) {
      // Le paiement est déjà confirmé : l'échec d'émission est journalisé et rattrapable (rejeu de l'événement).
      this.logger.error(
        `Facture de vente non émise pour le paiement ${event.payment.id} : ${String(error)}`,
      );
    }
  }
}
