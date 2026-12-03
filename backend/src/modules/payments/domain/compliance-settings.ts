import { DomainError } from "../../../shared/errors";

import { DEFAULT_TAX_SETTINGS, MAX_VAT_RATE_BP, VAT_MODES } from "./tax";
import type { TaxSettings, VatMode } from "./tax";

export class ComplianceSettingInvalidError extends DomainError {
  readonly code = "PARAMETRE_CONFORMITE_INVALIDE";
}

/** Règles de contrôle automatique des demandes de remboursement (recommandation seulement, jamais d'exécution). */
export interface RefundRules {
  /** Délai maximal entre l'achat et la demande, en jours. */
  maxDays: number;
  /** Progression maximale (strictement inférieure) dans la formation, en pourcentage. */
  maxProgressPercent: number;
  /** Nombre maximal de remboursements déjà accordés à un même apprenant sur 12 mois glissants. */
  maxPerLearnerYear: number;
}

/** Défauts alignés sur la politique de la section 9.5 (7 jours, moins de 20 %). */
export const DEFAULT_REFUND_RULES: RefundRules = {
  maxDays: 7,
  maxProgressPercent: 20,
  maxPerLearnerYear: 3,
};

export interface ComplianceSettings {
  tax: TaxSettings;
  refund: RefundRules;
}

export const DEFAULT_COMPLIANCE_SETTINGS: ComplianceSettings = {
  tax: DEFAULT_TAX_SETTINGS,
  refund: DEFAULT_REFUND_RULES,
};

/** Clés de la table clé/valeur versionnée des paramètres plateforme (aucune migration nécessaire). */
export const COMPLIANCE_SETTING_KEYS = [
  "TAX_ENABLED",
  "TAX_DEFAULT_RATE_BP",
  "TAX_COUNTRY_RATES",
  "TAX_MODE",
  "TAX_LEGAL_NOTE",
  "REFUND_MAX_DAYS",
  "REFUND_MAX_PROGRESS_PERCENT",
  "REFUND_MAX_PER_LEARNER_YEAR",
] as const;

export type ComplianceSettingKey = (typeof COMPLIANCE_SETTING_KEYS)[number];

export interface StoredSettingRow {
  key: string;
  value: string;
  effectiveFrom: Date;
}

export interface ComplianceSettingChange {
  key: ComplianceSettingKey;
  value: string;
}

/** Valeur en vigueur d'une clé : la plus récente dont la date d'effet est atteinte. */
function latestValues(rows: readonly StoredSettingRow[], now: Date): Map<string, string> {
  const latest = new Map<string, StoredSettingRow>();
  for (const row of rows) {
    if (row.effectiveFrom.getTime() > now.getTime()) continue;
    const current = latest.get(row.key);
    if (!current || row.effectiveFrom.getTime() >= current.effectiveFrom.getTime())
      latest.set(row.key, row);
  }
  return new Map([...latest].map(([key, row]) => [key, row.value]));
}

function parseIntOr(raw: string | undefined, fallback: number): number {
  if (raw === undefined) return fallback;
  const parsed = Number(raw);
  return Number.isInteger(parsed) ? parsed : fallback;
}

/** « CI=1800;SN=1800 » vers un objet ; une entrée invalide est ignorée à la lecture (la validation est à l'écriture). */
export function parseCountryRates(raw: string | undefined): Record<string, number> {
  const rates: Record<string, number> = {};
  for (const part of (raw ?? "").split(";")) {
    const [country, rate] = part.split("=");
    const code = country?.trim().toUpperCase();
    const value = Number(rate);
    if (
      code &&
      /^[A-Z]{2}$/.test(code) &&
      Number.isInteger(value) &&
      value >= 0 &&
      value <= MAX_VAT_RATE_BP
    ) {
      rates[code] = value;
    }
  }
  return rates;
}

export function formatCountryRates(rates: Readonly<Record<string, number>>): string {
  return Object.entries(rates)
    .map(([country, rate]) => `${country}=${rate}`)
    .join(";");
}

/** Résout les paramètres en vigueur ; toute valeur absente ou illisible retombe sur le défaut sûr. */
export function resolveComplianceSettings(
  rows: readonly StoredSettingRow[],
  now: Date = new Date(),
): ComplianceSettings {
  const values = latestValues(rows, now);
  const mode = values.get("TAX_MODE");
  return {
    tax: {
      enabled: values.get("TAX_ENABLED") === "true",
      defaultRateBp: clamp(parseIntOr(values.get("TAX_DEFAULT_RATE_BP"), 0), 0, MAX_VAT_RATE_BP),
      countryRatesBp: parseCountryRates(values.get("TAX_COUNTRY_RATES")),
      mode: VAT_MODES.includes(mode as VatMode) ? (mode as VatMode) : DEFAULT_TAX_SETTINGS.mode,
      legalNote: values.get("TAX_LEGAL_NOTE") ?? "",
    },
    refund: {
      maxDays: clamp(
        parseIntOr(values.get("REFUND_MAX_DAYS"), DEFAULT_REFUND_RULES.maxDays),
        0,
        365,
      ),
      maxProgressPercent: clamp(
        parseIntOr(
          values.get("REFUND_MAX_PROGRESS_PERCENT"),
          DEFAULT_REFUND_RULES.maxProgressPercent,
        ),
        0,
        100,
      ),
      maxPerLearnerYear: clamp(
        parseIntOr(
          values.get("REFUND_MAX_PER_LEARNER_YEAR"),
          DEFAULT_REFUND_RULES.maxPerLearnerYear,
        ),
        0,
        100,
      ),
    },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Corps partiel d'une mise à jour Admin. */
export interface ComplianceSettingsUpdate {
  tax?: Partial<Omit<TaxSettings, "countryRatesBp">> & { countryRatesBp?: Record<string, number> };
  refund?: Partial<RefundRules>;
}

function requireInt(label: string, value: number, min: number, max: number): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new ComplianceSettingInvalidError(`${label} doit être un entier entre ${min} et ${max}.`);
  }
}

/** Valide une mise à jour partielle et la traduit en lignes à historiser. Rien n'est écrit si une valeur est invalide. */
export function buildComplianceChanges(
  update: ComplianceSettingsUpdate,
): ComplianceSettingChange[] {
  const changes: ComplianceSettingChange[] = [];
  const { tax, refund } = update;
  if (tax?.enabled !== undefined) changes.push({ key: "TAX_ENABLED", value: String(tax.enabled) });
  if (tax?.defaultRateBp !== undefined) {
    requireInt("Le taux de TVA par défaut (points de base)", tax.defaultRateBp, 0, MAX_VAT_RATE_BP);
    changes.push({ key: "TAX_DEFAULT_RATE_BP", value: String(tax.defaultRateBp) });
  }
  if (tax?.countryRatesBp !== undefined) {
    for (const [country, rate] of Object.entries(tax.countryRatesBp)) {
      if (!/^[A-Za-z]{2}$/.test(country)) {
        throw new ComplianceSettingInvalidError(`Code pays invalide : ${country}.`);
      }
      requireInt(`Le taux de TVA de ${country}`, rate, 0, MAX_VAT_RATE_BP);
    }
    const normalized = Object.fromEntries(
      Object.entries(tax.countryRatesBp).map(([k, v]) => [k.toUpperCase(), v]),
    );
    changes.push({ key: "TAX_COUNTRY_RATES", value: formatCountryRates(normalized) });
  }
  if (tax?.mode !== undefined) {
    if (!VAT_MODES.includes(tax.mode))
      throw new ComplianceSettingInvalidError("Régime de TVA inconnu.");
    changes.push({ key: "TAX_MODE", value: tax.mode });
  }
  if (tax?.legalNote !== undefined) {
    if (tax.legalNote.length > 500)
      throw new ComplianceSettingInvalidError("La mention légale dépasse 500 caractères.");
    changes.push({ key: "TAX_LEGAL_NOTE", value: tax.legalNote.trim() });
  }
  if (refund?.maxDays !== undefined) {
    requireInt("Le délai de remboursement (jours)", refund.maxDays, 0, 365);
    changes.push({ key: "REFUND_MAX_DAYS", value: String(refund.maxDays) });
  }
  if (refund?.maxProgressPercent !== undefined) {
    requireInt("La progression maximale (%)", refund.maxProgressPercent, 0, 100);
    changes.push({ key: "REFUND_MAX_PROGRESS_PERCENT", value: String(refund.maxProgressPercent) });
  }
  if (refund?.maxPerLearnerYear !== undefined) {
    requireInt(
      "Le plafond de remboursements par apprenant et par an",
      refund.maxPerLearnerYear,
      0,
      100,
    );
    changes.push({ key: "REFUND_MAX_PER_LEARNER_YEAR", value: String(refund.maxPerLearnerYear) });
  }
  return changes;
}
