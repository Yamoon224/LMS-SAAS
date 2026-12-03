/**
 * ADM-25 : registre des ventes hors plateforme (paiement hors ligne déclaré par les entreprises : virement, espèces,
 * mobile money direct), toutes entreprises confondues. Lecture seule ; le montant retenu est celui déclaré par le
 * gestionnaire à la validation (RG-07), à défaut le prix figé à l'inscription.
 */
export type OfflineSaleStatus =
  "PENDING_VALIDATION" | "ACTIVE" | "COMPLETED" | "EXPIRED" | "SUSPENDED" | "REFUSED";

export interface OfflineSaleRow {
  enrollmentId: string;
  tenantId: string;
  tenantName: string;
  courseTitle: string;
  learnerName: string;
  learnerEmail: string;
  status: OfflineSaleStatus;
  reference: string | null;
  declaredAmount: number;
  currency: string;
  refusalReason: string | null;
  createdAt: Date;
}

export interface OfflineSalesFilter {
  from: Date;
  to: Date;
  tenantId?: string;
  status?: OfflineSaleStatus;
}

export interface OfflineSalesTotals {
  currency: string;
  /** Ventes confirmées (ACTIVE, COMPLETED, EXPIRED, SUSPENDED : le paiement a été accepté). */
  confirmedCount: number;
  confirmedAmount: number;
  pendingCount: number;
  pendingAmount: number;
  refusedCount: number;
}

export interface OfflineSalesRegister {
  rows: OfflineSaleRow[];
  totals: OfflineSalesTotals[];
}

export const OFFLINE_SALES_MAX_ROWS = 500;

/** Totaux par devise : une somme ne mélange jamais deux devises. */
export function summarizeOfflineSales(rows: readonly OfflineSaleRow[]): OfflineSalesTotals[] {
  const byCurrency = new Map<string, OfflineSalesTotals>();
  for (const row of rows) {
    const total = byCurrency.get(row.currency) ?? {
      currency: row.currency,
      confirmedCount: 0,
      confirmedAmount: 0,
      pendingCount: 0,
      pendingAmount: 0,
      refusedCount: 0,
    };
    if (row.status === "REFUSED") {
      total.refusedCount += 1;
    } else if (row.status === "PENDING_VALIDATION") {
      total.pendingCount += 1;
      total.pendingAmount += row.declaredAmount;
    } else {
      total.confirmedCount += 1;
      total.confirmedAmount += row.declaredAmount;
    }
    byCurrency.set(row.currency, total);
  }
  return [...byCurrency.values()];
}
