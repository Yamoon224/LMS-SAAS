import { Inject, Injectable } from "@nestjs/common";

import {
  buildComplianceChanges,
  DEFAULT_COMPLIANCE_SETTINGS,
  resolveComplianceSettings,
} from "../domain/compliance-settings";
import type { ComplianceSettings, ComplianceSettingsUpdate } from "../domain/compliance-settings";
import { COMPLIANCE_SETTINGS_REPOSITORY } from "../domain/sale-invoice.ports";
import type { ComplianceSettingsRepositoryPort } from "../domain/sale-invoice.ports";

/** Paramètres de conformité en vigueur (TVA, règles de remboursement), lus à l'usage, jamais copiés au démarrage. */
@Injectable()
export class GetComplianceSettingsUseCase {
  constructor(
    @Inject(COMPLIANCE_SETTINGS_REPOSITORY)
    private readonly repository: ComplianceSettingsRepositoryPort,
  ) {}

  async execute(now: Date = new Date()): Promise<ComplianceSettings> {
    return resolveComplianceSettings(await this.repository.listRows(), now);
  }

  defaults(): ComplianceSettings {
    return DEFAULT_COMPLIANCE_SETTINGS;
  }
}

/** Mise à jour Admin : toute valeur est validée avant écriture, chaque changement est historisé (aucune réécriture). */
@Injectable()
export class UpdateComplianceSettingsUseCase {
  constructor(
    @Inject(COMPLIANCE_SETTINGS_REPOSITORY)
    private readonly repository: ComplianceSettingsRepositoryPort,
    private readonly getSettings: GetComplianceSettingsUseCase,
  ) {}

  async execute(
    update: ComplianceSettingsUpdate,
    actorUserId: string | null,
  ): Promise<ComplianceSettings> {
    const changes = buildComplianceChanges(update);
    if (changes.length > 0) await this.repository.append(changes, new Date(), actorUserId);
    return this.getSettings.execute();
  }
}
