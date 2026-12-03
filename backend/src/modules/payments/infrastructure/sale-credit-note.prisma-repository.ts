import { Injectable } from "@nestjs/common";
import type { Prisma, SaleCreditNote as SaleCreditNoteRecord } from "@prisma/client";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { EInvoiceTransition } from "../domain/einvoice";
import { buildSaleCreditNoteNumber, sumCredited } from "../domain/sale-credit-note";
import type { CreditedTotals, NewSaleCreditNote, SaleCreditNote } from "../domain/sale-credit-note";
import type { SaleCreditNoteRepositoryPort } from "../domain/sale-credit-note.ports";
import type { SaleInvoice } from "../domain/sale-invoice";

function toDomain(record: SaleCreditNoteRecord): SaleCreditNote {
  return {
    id: record.id,
    tenantId: record.tenantId,
    invoiceId: record.invoiceId,
    invoiceNumber: record.invoiceNumber,
    paymentId: record.paymentId,
    buyerUserId: record.buyerUserId,
    year: record.year,
    sequence: record.sequence,
    number: record.number,
    issuedAt: record.issuedAt,
    currency: record.currency,
    netAmount: record.netAmount,
    vatAmount: record.vatAmount,
    vatRateBp: record.vatRateBp,
    totalAmount: record.totalAmount,
    reason: record.reason,
    einvoiceStatus: record.einvoiceStatus,
    einvoiceReference: record.einvoiceReference,
    einvoiceError: record.einvoiceError,
    einvoiceAttempts: record.einvoiceAttempts,
    einvoiceNextAttemptAt: record.einvoiceNextAttemptAt,
  };
}

@Injectable()
export class SaleCreditNotePrismaRepository implements SaleCreditNoteRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async issue(
    invoice: Pick<SaleInvoice, "id" | "tenantId">,
    build: (credited: CreditedTotals) => NewSaleCreditNote | null,
  ): Promise<SaleCreditNote | null> {
    const record = await this.prisma.$transaction(async (tx) => {
      // Verrou par facture jusqu'à la fin de la transaction : deux remboursements simultanés se suivent, le plafond
      // cumulé est donc toujours calculé sur les avoirs déjà validés.
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${invoice.id}))`;
      const existing = await tx.saleCreditNote.findMany({ where: { invoiceId: invoice.id } });
      const input = build(sumCredited(existing));
      if (!input) return null;

      const year = input.issuedAt.getUTCFullYear();
      // Même mécanisme que les factures : incrément du compteur dans la MÊME transaction que la création.
      const rows = await tx.$queryRaw<Array<{ last_number: number }>>`
        INSERT INTO sale_credit_note_counters (tenant_id, year, last_number)
        VALUES (${input.tenantId}, ${year}, 1)
        ON CONFLICT (tenant_id, year) DO UPDATE SET last_number = sale_credit_note_counters.last_number + 1
        RETURNING last_number`;
      const sequence = Number(rows[0]?.last_number);
      return tx.saleCreditNote.create({
        data: {
          ...input,
          year,
          sequence,
          number: buildSaleCreditNoteNumber(year, sequence),
        } satisfies Prisma.SaleCreditNoteUncheckedCreateInput,
      });
    });
    return record ? toDomain(record) : null;
  }

  async findByIdForTenant(tenantId: string, noteId: string): Promise<SaleCreditNote | null> {
    const record = await this.prisma.saleCreditNote.findFirst({ where: { id: noteId, tenantId } });
    return record ? toDomain(record) : null;
  }

  async findByIdForBuyer(userId: string, noteId: string): Promise<SaleCreditNote | null> {
    const record = await this.prisma.saleCreditNote.findFirst({
      where: { id: noteId, buyerUserId: userId },
    });
    return record ? toDomain(record) : null;
  }

  async listForTenant(tenantId: string, limit: number): Promise<SaleCreditNote[]> {
    const records = await this.prisma.saleCreditNote.findMany({
      where: { tenantId },
      orderBy: { issuedAt: "desc" },
      take: limit,
    });
    return records.map(toDomain);
  }

  async listForBuyer(userId: string): Promise<SaleCreditNote[]> {
    const records = await this.prisma.saleCreditNote.findMany({
      where: { buyerUserId: userId },
      orderBy: { issuedAt: "desc" },
    });
    return records.map(toDomain);
  }

  async listDueForTransmission(now: Date, limit: number): Promise<SaleCreditNote[]> {
    const records = await this.prisma.saleCreditNote.findMany({
      where: {
        einvoiceStatus: "PENDING",
        OR: [{ einvoiceNextAttemptAt: null }, { einvoiceNextAttemptAt: { lte: now } }],
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
    return records.map(toDomain);
  }

  async saveTransmission(noteId: string, transition: EInvoiceTransition): Promise<void> {
    await this.prisma.saleCreditNote.update({
      where: { id: noteId },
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

  async requeue(noteId: string, now: Date): Promise<boolean> {
    const result = await this.prisma.saleCreditNote.updateMany({
      where: { id: noteId, einvoiceStatus: "REJECTED" },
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
    const groups = await this.prisma.saleCreditNote.groupBy({
      by: ["einvoiceStatus"],
      _count: { _all: true },
    });
    return Object.fromEntries(groups.map((group) => [group.einvoiceStatus, group._count._all]));
  }

  async listByEInvoiceStatus(status: string, limit: number): Promise<SaleCreditNote[]> {
    const records = await this.prisma.saleCreditNote.findMany({
      where: { einvoiceStatus: status as SaleCreditNoteRecord["einvoiceStatus"] },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return records.map(toDomain);
  }
}
