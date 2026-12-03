import type { AiSettings, AiSettingChange, StoredAiSettingRow } from "./ai-settings";

/** Portefeuille de crédits IA de l'entreprise (implémenté par un adaptateur sur la façade ai-translation). */
export interface AiCreditsPort {
  getBalance(tenantId: string): Promise<number>;
  /** Débite et trace une ligne de grand livre portant `note`. Lève AiCreditsInsufficientError si le solde manque. */
  spend(tenantId: string, amount: number, note: string): Promise<void>;
  refund(tenantId: string, amount: number, note: string): Promise<void>;
}

export const AI_CREDITS = Symbol("AI_CREDITS");

export interface AiSettingHistoryEntry {
  key: string;
  value: string;
  effectiveFrom: Date;
  changedByUserId: string | null;
}

/** Paramètres IA : table clé/valeur versionnée, on n'écrit que par insertion (comme les paramètres financiers). */
export interface AiSettingsRepositoryPort {
  listRows(): Promise<StoredAiSettingRow[]>;
  append(
    changes: AiSettingChange[],
    effectiveFrom: Date,
    changedByUserId: string | null,
  ): Promise<void>;
  listHistory(limit: number): Promise<AiSettingHistoryEntry[]>;
}

export const AI_SETTINGS_REPOSITORY = Symbol("AI_SETTINGS_REPOSITORY");

/** Recettes en crédits IA : total consommé par les générations sur une période. */
export interface AiRevenueRow {
  month: string;
  credits: number;
  generations: number;
}

export interface AiRevenueReaderPort {
  /** Crédits consommés par les générations IA, par mois (les 12 derniers mois). */
  monthlyGenerationCredits(since: Date): Promise<AiRevenueRow[]>;
}

export const AI_REVENUE_READER = Symbol("AI_REVENUE_READER");

export type { AiSettings };
