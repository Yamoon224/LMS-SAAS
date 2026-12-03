import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { SaleInvoiceContext, SaleInvoiceContextPort } from "../domain/sale-invoice.ports";

import { SALE_INVOICE_PAYMENT_SELECT, toSaleInvoiceContext } from "./sale-invoice-context.mapper";

/**
 * Lit le paiement, l'inscription, l'apprenant, son profil de facturation facultatif et l'identité légale de l'entreprise
 * (Tenant.legalInfo : raison sociale, NIF, RCCM, adresse) pour figer l'identité sur la facture.
 */
@Injectable()
export class SaleInvoiceContextPrismaAdapter implements SaleInvoiceContextPort {
  constructor(private readonly prisma: PrismaService) {}

  async load(paymentId: string): Promise<SaleInvoiceContext | null> {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      select: SALE_INVOICE_PAYMENT_SELECT,
    });
    if (!payment) return null;
    const billing = payment.enrollment?.userId
      ? await this.prisma.learnerBillingProfile.findUnique({
          where: { userId: payment.enrollment.userId },
        })
      : null;
    return toSaleInvoiceContext(payment, billing);
  }
}
