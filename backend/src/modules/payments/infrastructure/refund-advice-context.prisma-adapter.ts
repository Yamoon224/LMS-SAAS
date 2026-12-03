import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { RefundAdviceContext, RefundAdviceContextPort } from "../domain/sale-invoice.ports";

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

/** Contexte des contrôles de remboursement, lu en deux requêtes pour tout un lot de demandes. */
@Injectable()
export class RefundAdviceContextPrismaAdapter implements RefundAdviceContextPort {
  constructor(private readonly prisma: PrismaService) {}

  async loadMany(
    requests: ReadonlyArray<{ id: string; paymentId: string; learnerUserId: string | null }>,
    now: Date,
  ): Promise<Map<string, RefundAdviceContext>> {
    const result = new Map<string, RefundAdviceContext>();
    if (requests.length === 0) return result;

    const paymentIds = [...new Set(requests.map((request) => request.paymentId))];
    const learnerIds = [
      ...new Set(
        requests.flatMap((request) => (request.learnerUserId ? [request.learnerUserId] : [])),
      ),
    ];
    const since = new Date(now.getTime() - YEAR_MS);

    const [payments, siblings, learnerRefunds] = await Promise.all([
      this.prisma.payment.findMany({
        where: { id: { in: paymentIds } },
        select: { id: true, status: true, amount: true },
      }),
      // Demandes acceptées ou remboursées du même paiement (la demande évaluée est exclue plus bas, par identifiant).
      this.prisma.refund.findMany({
        where: { paymentId: { in: paymentIds }, status: { in: ["ACCEPTED", "REFUNDED"] } },
        select: { id: true, paymentId: true, amount: true },
      }),
      learnerIds.length === 0
        ? Promise.resolve([] as Array<{ payment: { enrollment: { userId: string } | null } }>)
        : this.prisma.refund.findMany({
            where: {
              status: { in: ["ACCEPTED", "REFUNDED"] },
              requestedAt: { gte: since },
              payment: { enrollment: { userId: { in: learnerIds } } },
            },
            select: { payment: { select: { enrollment: { select: { userId: true } } } } },
          }),
    ]);

    const paymentById = new Map(payments.map((payment) => [payment.id, payment]));
    const learnerCount = new Map<string, number>();
    for (const refund of learnerRefunds) {
      const userId = refund.payment.enrollment?.userId;
      if (userId) learnerCount.set(userId, (learnerCount.get(userId) ?? 0) + 1);
    }

    for (const request of requests) {
      const payment = paymentById.get(request.paymentId);
      if (!payment) continue;
      const others = siblings
        .filter((refund) => refund.paymentId === request.paymentId && refund.id !== request.id)
        .reduce((sum, refund) => sum + refund.amount, 0);
      const ownActive = siblings.some((refund) => refund.id === request.id);
      result.set(request.id, {
        paymentStatus: payment.status,
        paymentAmount: payment.amount,
        alreadyRefundedAmount: others,
        // Une demande déjà acceptée compte dans le décompte de son propre apprenant : on l'en retire pour ne pas se
        // pénaliser soi-même.
        learnerRefundsLast12Months: Math.max(
          0,
          (request.learnerUserId ? (learnerCount.get(request.learnerUserId) ?? 0) : 0) -
            (ownActive ? 1 : 0),
        ),
      });
    }
    return result;
  }
}
