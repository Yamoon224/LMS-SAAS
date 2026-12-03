import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { AiRevenueReaderPort, AiRevenueRow } from "../domain/ai-billing.ports";

/** Préfixe commun des notes de grand livre écrites par la génération IA (débit et restitution). */
export const AI_LEDGER_NOTE_PREFIX = "Génération IA";

/** Lit le grand livre des crédits : débits de génération nets des restitutions, regroupés par mois UTC. */
@Injectable()
export class AiRevenuePrismaReader implements AiRevenueReaderPort {
  constructor(private readonly prisma: PrismaService) {}

  async monthlyGenerationCredits(since: Date): Promise<AiRevenueRow[]> {
    const entries = await this.prisma.creditLedgerEntry.findMany({
      where: {
        createdAt: { gte: since },
        type: { in: ["DEBIT", "REFUND"] },
        note: { startsWith: AI_LEDGER_NOTE_PREFIX },
      },
      select: { type: true, amount: true, createdAt: true },
    });

    const byMonth = new Map<string, AiRevenueRow>();
    for (const entry of entries) {
      const month = entry.createdAt.toISOString().slice(0, 7);
      const row = byMonth.get(month) ?? { month, credits: 0, generations: 0 };
      row.credits -= entry.amount; // débit négatif => consommation positive ; restitution positive => déduite
      if (entry.type === "DEBIT") row.generations += 1;
      byMonth.set(month, row);
    }
    return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
  }
}
