import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { OfflineSaleRow, OfflineSalesFilter } from "../domain/offline-sales";
import type { OfflineSalesRepositoryPort } from "../domain/offline-sales.repository.port";

/** Lecture directe des inscriptions (même précédent documenté que `analytics.prisma-repository.ts`). Aucune écriture. */
@Injectable()
export class OfflineSalesPrismaRepository implements OfflineSalesRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(filter: OfflineSalesFilter, limit: number): Promise<OfflineSaleRow[]> {
    const records = await this.prisma.enrollment.findMany({
      where: {
        createdAt: { gte: filter.from, lte: filter.to },
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.tenantId ? { course: { tenantId: filter.tenantId } } : {}),
        // Une inscription hors plateforme porte une référence et/ou un montant déclarés ; une inscription manuelle
        // gratuite (ENT-62) n'en porte pas et n'est donc pas une vente.
        OR: [{ offlinePaymentReference: { not: null } }, { offlinePaymentAmount: { not: null } }],
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        status: true,
        pricePaid: true,
        currency: true,
        offlinePaymentReference: true,
        offlinePaymentAmount: true,
        refusalReason: true,
        createdAt: true,
        user: { select: { firstName: true, lastName: true, email: true } },
        course: { select: { title: true, tenantId: true, tenant: { select: { name: true } } } },
      },
    });

    return records.map((record) => ({
      enrollmentId: record.id,
      tenantId: record.course.tenantId,
      tenantName: record.course.tenant.name,
      courseTitle: record.course.title,
      learnerName: `${record.user.firstName} ${record.user.lastName}`.trim(),
      learnerEmail: record.user.email,
      status: record.status as OfflineSaleRow["status"],
      reference: record.offlinePaymentReference,
      declaredAmount: record.offlinePaymentAmount ?? record.pricePaid,
      currency: record.currency,
      refusalReason: record.refusalReason,
      createdAt: record.createdAt,
    }));
  }
}
