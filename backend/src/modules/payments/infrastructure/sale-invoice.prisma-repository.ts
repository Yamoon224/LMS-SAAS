import { Injectable } from "@nestjs/common";
import type { Prisma, SaleInvoice as SaleInvoiceRecord } from "@prisma/client";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { EInvoiceTransition } from "../domain/einvoice";
import { buildSaleInvoiceNumber } from "../domain/sale-invoice";
import type { NewSaleInvoice, SaleInvoice } from "../domain/sale-invoice";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";
import type { VatMode } from "../domain/tax";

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
    const existing = await this.prisma.saleInvoice.findUnique({
      where: { paymentId: input.paymentId },
    });
    if (existing) return { invoice: toDomain(existing), created: false };

    const year = input.issuedAt.getUTCFullYear();
    try {
      const record = await this.prisma.$transaction(async (tx) => {
        // Incrément atomique du compteur (verrou de ligne) dans la MÊME transaction que la création : si la création
        // échoue, l'incrément est annulé avec elle et aucun numéro n'est perdu.
        const rows = await tx.$queryRaw<Array<{ last_number: number }>>`
          INSERT INTO sale_invoice_counters (tenant_id, year, last_number)
          VALUES (${input.tenantId}, ${year}, 1)
          ON CONFLICT (tenant_id, year) DO UPDATE SET last_number = sale_invoice_counters.last_number + 1
          RETURNING last_number`;
        const sequence = Number(rows[0]?.last_number);
        return tx.saleInvoice.create({
          data: {
            ...input,
            year,
            sequence,
            number: buildSaleInvoiceNumber(year, sequence),
          } satisfies Prisma.SaleInvoiceUncheckedCreateInput,
        });
      });
      return { invoice: toDomain(record), created: true };
    } catch (error) {
      // Deux événements simultanés pour le même paiement : l'un perd sur la contrainte unique, la transaction (et son
      // numéro) est annulée, on renvoie la facture gagnante.
      const winner = await this.prisma.saleInvoice.findUnique({
        where: { paymentId: input.paymentId },
      });
      if (winner) return { invoice: toDomain(winner), created: false };
      throw error;
    }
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
