import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { SaleInvoiceContext, SaleInvoiceContextPort } from "../domain/sale-invoice.ports";

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/**
 * Lit le paiement, l'inscription, l'apprenant et l'identité légale de l'entreprise (Tenant.legalInfo : raison sociale,
 * NIF, RCCM, adresse, déjà saisis dans les paramètres de l'entreprise) pour figer l'identité sur la facture.
 */
@Injectable()
export class SaleInvoiceContextPrismaAdapter implements SaleInvoiceContextPort {
  constructor(private readonly prisma: PrismaService) {}

  async load(paymentId: string): Promise<SaleInvoiceContext | null> {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      select: {
        id: true,
        tenantId: true,
        type: true,
        status: true,
        amount: true,
        currency: true,
        updatedAt: true,
        enrollmentId: true,
        tenant: { select: { name: true, country: true, legalInfo: true } },
        enrollment: {
          select: {
            userId: true,
            course: { select: { title: true } },
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
    if (
      !payment ||
      payment.type !== "COURSE_ENROLLMENT" ||
      !payment.enrollmentId ||
      !payment.enrollment
    )
      return null;
    if (payment.status !== "SUCCEEDED") return null;

    const legal = (payment.tenant.legalInfo ?? {}) as Record<string, unknown>;
    const buyer = payment.enrollment.user;
    return {
      tenantId: payment.tenantId,
      paymentId: payment.id,
      enrollmentId: payment.enrollmentId,
      buyerUserId: payment.enrollment.userId,
      amount: payment.amount,
      currency: payment.currency,
      // Date de confirmation : dernière mise à jour du paiement devenu SUCCEEDED.
      paidAt: payment.updatedAt,
      courseTitle: payment.enrollment.course.title,
      tenantCountry: payment.tenant.country,
      sellerName: text(legal.legalName) ?? payment.tenant.name,
      sellerTaxId: text(legal.taxId),
      sellerRccm: text(legal.registrationNumber),
      sellerAddress: text(legal.address),
      buyerName: buyer ? `${buyer.firstName} ${buyer.lastName}`.trim() : "Client",
      buyerEmail: buyer?.email ?? null,
    };
  }
}
