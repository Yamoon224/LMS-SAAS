import { Injectable } from "@nestjs/common";
import type { SaleInvoice as SaleInvoiceRecord } from "@prisma/client";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { EInvoiceTransition } from "../domain/einvoice";
import type { NewSaleInvoice, SaleInvoice } from "../domain/sale-invoice";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";
import type { VatMode } from "../domain/tax";

import { issueSaleInvoiceRecord } from "./sale-invoice-issuer";

function toDomain(record: SaleInvoiceRecord): SaleInvoice {
  return {
    id: record.id,
    tenantId: record.tenantId,
    paymentId: record.paymentId,
    enrollmentId: record.enrollmentId,
    buyerUserId: record.buyerUserId,
    year: record.year,
    sequence: record.sequence,
    number: record.number,
    issuedAt: record.issuedAt,
    currency: record.currency,
    netAmount: record.netAmount,
    vatAmount: record.vatAmount,
    vatRateBp: record.vatRateBp,
    vatMode: record.vatMode as VatMode,
    vatLegalNote: record.vatLegalNote,
    totalAmount: record.totalAmount,
    description: record.description,
    sellerName: record.sellerName,
    sellerTaxId: record.sellerTaxId,
    sellerRccm: record.sellerRccm,
    sellerAddress: record.sellerAddress,
    buyerName: record.buyerName,
    buyerEmail: record.buyerEmail,
    buyerTaxId: record.buyerTaxId,
    buyerAddress: record.buyerAddress,
    einvoiceStatus: record.einvoiceStatus,
    einvoiceReference: record.einvoiceReference,
    einvoiceError: record.einvoiceError,
    einvoiceAttempts: record.einvoiceAttempts,
    einvoiceNextAttemptAt: record.einvoiceNextAttemptAt,
  };
}

@Injectable()
export class SaleInvoicePrismaRepository implements SaleInvoiceRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async issue(input: NewSaleInvoice): Promise<{ invoice: SaleInvoice; created: boolean }> {
    const { invoice, created } = await issueSaleInvoiceRecord(this.prisma, input);
    return { invoice: toDomain(invoice), created };
  }

  async findByPaymentId(paymentId: string): Promise<SaleInvoice | null> {
    const record = await this.prisma.saleInvoice.findUnique({ where: { paymentId } });
    return record ? toDomain(record) : null;
  }

  async findByIdForTenant(tenantId: string, invoiceId: string): Promise<SaleInvoice | null> {
    const record = await this.prisma.saleInvoice.findFirst({ where: { id: invoiceId, tenantId } });
    return record ? toDomain(record) : null;
  }

  async findByIdForBuyer(userId: string, invoiceId: string): Promise<SaleInvoice | null> {
    const record = await this.prisma.saleInvoice.findFirst({
      where: { id: invoiceId, buyerUserId: userId },
    });
    return record ? toDomain(record) : null;
  }

  async listForTenant(tenantId: string, limit: number): Promise<SaleInvoice[]> {
    const records = await this.prisma.saleInvoice.findMany({
      where: { tenantId },
      orderBy: { issuedAt: "desc" },
      take: limit,
    });
    return records.map(toDomain);
  }

  async listForBuyer(userId: string): Promise<SaleInvoice[]> {
    const records = await this.prisma.saleInvoice.findMany({
      where: { buyerUserId: userId },
      orderBy: { issuedAt: "desc" },
    });
    return records.map(toDomain);
  }

  async listDueForTransmission(now: Date, limit: number): Promise<SaleInvoice[]> {
    const records = await this.prisma.saleInvoice.findMany({
      where: {
        einvoiceStatus: "PENDING",
        OR: [{ einvoiceNextAttemptAt: null }, { einvoiceNextAttemptAt: { lte: now } }],
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
    return records.map(toDomain);
  }

  async saveTransmission(invoiceId: string, transition: EInvoiceTransition): Promise<void> {
    await this.prisma.saleInvoice.update({
      where: { id: invoiceId },
      data: {
        einvoiceStatus: transition.status,
        einvoiceReference: transition.reference,
        einvoiceError: transition.error,
        einvoiceAttempts: transition.attempts,
        einvoiceNextAttemptAt: transition.nextAttemptAt,
        einvoiceSubmittedAt: transition.submittedAt,
      },
    });
  }

  async requeue(invoiceId: string, now: Date): Promise<boolean> {
    const result = await this.prisma.saleInvoice.updateMany({
      where: { id: invoiceId, einvoiceStatus: "REJECTED" },
      data: {
        einvoiceStatus: "PENDING",
        einvoiceAttempts: 0,
        einvoiceNextAttemptAt: now,
        einvoiceError: null,
      },
    });
    return result.count > 0;
  }

  async countByEInvoiceStatus(): Promise<Record<string, number>> {
    const groups = await this.prisma.saleInvoice.groupBy({
      by: ["einvoiceStatus"],
      _count: { _all: true },
    });
    return Object.fromEntries(groups.map((group) => [group.einvoiceStatus, group._count._all]));
  }

  async listByEInvoiceStatus(status: string, limit: number): Promise<SaleInvoice[]> {
    const records = await this.prisma.saleInvoice.findMany({
      where: { einvoiceStatus: status as SaleInvoiceRecord["einvoiceStatus"] },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return records.map(toDomain);
  }
}
