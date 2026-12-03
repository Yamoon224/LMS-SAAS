import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import type { AiSettingHistoryEntry, AiSettingsRepositoryPort } from "../domain/ai-billing.ports";
import { AI_SETTING_KEYS } from "../domain/ai-settings";
import type { AiSettingChange, StoredAiSettingRow } from "../domain/ai-settings";

/** Réutilise la table clé/valeur versionnée des paramètres plateforme (clés AI_*), sans changer le schéma. */
@Injectable()
export class AiSettingsPrismaRepository implements AiSettingsRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listRows(): Promise<StoredAiSettingRow[]> {
    return this.prisma.platformSetting.findMany({
      where: { key: { in: [...AI_SETTING_KEYS] } },
      select: { key: true, value: true, effectiveFrom: true },
    });
  }

  async append(
    changes: AiSettingChange[],
    effectiveFrom: Date,
    changedByUserId: string | null,
  ): Promise<void> {
    await this.prisma.platformSetting.createMany({
      data: changes.map((change) => ({
        key: change.key,
        value: String(change.value),
        effectiveFrom,
        changedByUserId,
      })),
    });
  }

  async listHistory(limit: number): Promise<AiSettingHistoryEntry[]> {
    return this.prisma.platformSetting.findMany({
      where: { key: { in: [...AI_SETTING_KEYS] } },
      orderBy: { effectiveFrom: "desc" },
      take: limit,
      select: { key: true, value: true, effectiveFrom: true, changedByUserId: true },
    });
  }
}
