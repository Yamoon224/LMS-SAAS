import type { OfflineSaleRow, OfflineSalesFilter } from "./offline-sales";

/** Lecture seule des inscriptions réglées hors plateforme (ADM-25). */
export interface OfflineSalesRepositoryPort {
  list(filter: OfflineSalesFilter, limit: number): Promise<OfflineSaleRow[]>;
}

export const OFFLINE_SALES_REPOSITORY = Symbol("OFFLINE_SALES_REPOSITORY");
