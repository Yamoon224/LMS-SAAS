import type { Payout } from "./payout.entity";

/**
 * ADM-23 : lot de reversements « à payer ». Aucun virement n'est exécuté par la plateforme (pas d'API de transfert) :
 * l'Admin exporte ce lot, règle les entreprises depuis sa banque ou son mobile money, puis marque chaque reversement
 * comme exécuté avec sa preuve.
 */
export interface PayoutBatchLine {
  payoutId: string;
  tenantName: string;
  amount: number;
  currency: string;
  destinationType: string;
  accountName: string;
  accountNumber: string;
  requestedAt: Date | null;
}

export interface PayoutBatch {
  generatedAt: Date;
  lines: PayoutBatchLine[];
  /** Total par devise : un lot ne mélange jamais deux devises dans une même somme. */
  totals: { currency: string; count: number; amount: number }[];
}

export const PAYOUT_BATCH_COLUMNS = [
  "reference",
  "entreprise",
  "montant",
  "devise",
  "type_compte",
  "titulaire",
  "numero_compte",
  "demande_le",
] as const;

export function buildPayoutBatch(
  payouts: readonly Payout[],
  tenantNames: ReadonlyMap<string, string>,
  generatedAt: Date = new Date(),
): PayoutBatch {
  const lines = payouts.map<PayoutBatchLine>((payout) => ({
    payoutId: payout.id,
    tenantName: tenantNames.get(payout.tenantId) ?? payout.tenantId,
    amount: payout.amount,
    currency: payout.currency,
    destinationType: payout.destination.type,
    accountName: payout.destination.accountName,
    accountNumber: payout.destination.accountNumber,
    requestedAt: payout.requestedAt,
  }));

  const byCurrency = new Map<string, { currency: string; count: number; amount: number }>();
  for (const line of lines) {
    const total = byCurrency.get(line.currency) ?? { currency: line.currency, count: 0, amount: 0 };
    total.count += 1;
    total.amount += line.amount;
    byCurrency.set(line.currency, total);
  }
  return { generatedAt, lines, totals: [...byCurrency.values()] };
}

/** Échappe une cellule CSV et neutralise l'injection de formule (=, +, -, @) lue par un tableur. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV séparé par des points-virgules (tableur francophone), BOM UTF-8 pour les accents. */
export function payoutBatchToCsv(batch: PayoutBatch): string {
  const rows = batch.lines.map((line) =>
    [
      line.payoutId,
      line.tenantName,
      line.amount,
      line.currency,
      line.destinationType,
      line.accountName,
      line.accountNumber,
      line.requestedAt ? line.requestedAt.toISOString().slice(0, 10) : "",
    ]
      .map(csvCell)
      .join(";"),
  );
  return `﻿${[PAYOUT_BATCH_COLUMNS.join(";"), ...rows].join("\r\n")}\r\n`;
}
