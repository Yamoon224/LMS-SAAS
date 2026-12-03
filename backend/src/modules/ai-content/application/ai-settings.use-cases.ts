import { Inject, Injectable } from "@nestjs/common";

import { AI_REVENUE_READER, AI_SETTINGS_REPOSITORY } from "../domain/ai-billing.ports";
import type {
  AiRevenueReaderPort,
  AiRevenueRow,
  AiSettingHistoryEntry,
  AiSettingsRepositoryPort,
} from "../domain/ai-billing.ports";
import {
  DEFAULT_AI_SETTINGS,
  MAX_AI_COST,
  MAX_AI_LIMIT,
  planAiSettingsChange,
  resolveAiSettings,
} from "../domain/ai-settings";
import type { AiSettings, AiSettingsPatch } from "../domain/ai-settings";

/** Durée de vie du cache : chaque génération lit les paramètres. Un changement invalide le cache du processus. */
export const AI_SETTINGS_CACHE_TTL_MS = 30_000;

@Injectable()
export class GetAiSettingsUseCase {
  private cache: { settings: AiSettings; expiresAt: number } | null = null;

  constructor(
    @Inject(AI_SETTINGS_REPOSITORY) private readonly repository: AiSettingsRepositoryPort,
  ) {}

  async execute(now: Date = new Date()): Promise<AiSettings> {
    if (this.cache && this.cache.expiresAt > now.getTime())
      return structuredClone(this.cache.settings);
    const settings = resolveAiSettings(await this.repository.listRows(), now);
    this.cache = { settings, expiresAt: now.getTime() + AI_SETTINGS_CACHE_TTL_MS };
    return structuredClone(settings);
  }

  invalidate(): void {
    this.cache = null;
  }
}

/** Modifie coûts et limites : tout est validé avant la première écriture ; une valeur identique est ignorée. */
@Injectable()
export class UpdateAiSettingsUseCase {
  constructor(
    @Inject(AI_SETTINGS_REPOSITORY) private readonly repository: AiSettingsRepositoryPort,
    private readonly getSettings: GetAiSettingsUseCase,
  ) {}

  async execute(patch: AiSettingsPatch, actorUserId: string | null): Promise<AiSettings> {
    this.getSettings.invalidate();
    const current = await this.getSettings.execute();
    const changes = planAiSettingsChange(current, patch);
    if (changes.length > 0) {
      await this.repository.append(changes, new Date(), actorUserId);
      this.getSettings.invalidate();
    }
    return this.getSettings.execute();
  }
}

export interface AiSettingsView {
  settings: AiSettings;
  defaults: AiSettings;
  bounds: { maxCost: number; maxLimit: number };
  history: AiSettingHistoryEntry[];
}

@Injectable()
export class GetAiSettingsViewUseCase {
  constructor(
    private readonly getSettings: GetAiSettingsUseCase,
    @Inject(AI_SETTINGS_REPOSITORY) private readonly repository: AiSettingsRepositoryPort,
  ) {}

  async execute(): Promise<AiSettingsView> {
    return {
      settings: await this.getSettings.execute(),
      defaults: DEFAULT_AI_SETTINGS,
      bounds: { maxCost: MAX_AI_COST, maxLimit: MAX_AI_LIMIT },
      history: await this.repository.listHistory(30),
    };
  }
}

/** Ligne « revenus crédits IA » : crédits consommés par les générations de contenu, par mois (12 mois). */
@Injectable()
export class GetAiRevenueUseCase {
  constructor(@Inject(AI_REVENUE_READER) private readonly reader: AiRevenueReaderPort) {}

  async execute(now: Date = new Date()): Promise<{ months: AiRevenueRow[]; totalCredits: number }> {
    const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
    const months = await this.reader.monthlyGenerationCredits(since);
    return { months, totalCredits: months.reduce((sum, row) => sum + row.credits, 0) };
  }
}
