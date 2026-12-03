import { Injectable } from "@nestjs/common";
import { PrismaService } from "@shared/prisma/prisma.service";

import { COMPLIANCE_SETTING_KEYS } from "../domain/compliance-settings";
import type { ComplianceSettingChange, StoredSettingRow } from "../domain/compliance-settings";
import type { ComplianceSettingsRepositoryPort } from "../domain/sale-invoice.ports";

/** Réutilise la table clé/valeur versionnée des paramètres plateforme (clés TAX_* et REFUND_*), sans nouvelle table. */
@Injectable()
export class ComplianceSettingsPrismaRepository implements ComplianceSettingsRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  listRows(): Promise<StoredSettingRow[]> {
    return this.prisma.platformSetting.findMany({
      where: { key: { in: [...COMPLIANCE_SETTING_KEYS] } },
      select: { key: true, value: true, effectiveFrom: true },
    });
  }

  async append(
    changes: ComplianceSettingChange[],
    effectiveFrom: Date,
    changedByUserId: string | null,
  ): Promise<void> {
    await this.prisma.platformSetting.createMany({
      data: changes.map((change) => ({
        key: change.key,
        value: change.value,
        effectiveFrom,
        changedByUserId,
      })),
    });
  }
}
