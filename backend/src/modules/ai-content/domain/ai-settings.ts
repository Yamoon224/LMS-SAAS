import { DomainError } from "@shared/errors";

/** Types de génération facturés : un tarif en crédits par type. */
export const AI_GENERATION_KINDS = ["outline", "module", "quiz", "exam", "cover"] as const;
export type AiGenerationKind = (typeof AI_GENERATION_KINDS)[number];

export const AI_KIND_LABELS: Record<AiGenerationKind, string> = {
  outline: "plan de formation",
  module: "module",
  quiz: "quiz",
  exam: "examen",
  cover: "image de couverture",
};

export interface AiSettings {
  /** Crédits débités par génération réussie (0 = gratuit). */
  costs: Record<AiGenerationKind, number>;
  limits: {
    tenantPerMinute: number;
    tenantPerDay: number;
    userPerMinute: number;
    userPerDay: number;
  };
}

/** Défauts sûrs : un module coûte plus qu'un plan car il produit le plus de texte. */
export const DEFAULT_AI_SETTINGS: AiSettings = {
  costs: { outline: 20, module: 100, quiz: 40, exam: 80, cover: 30 },
  limits: { tenantPerMinute: 10, tenantPerDay: 200, userPerMinute: 5, userPerDay: 100 },
};

export const MAX_AI_COST = 100_000;
export const MAX_AI_LIMIT = 100_000;

/** Clés persistées dans la table clé/valeur des paramètres plateforme. Ne jamais renommer : elles sont stockées. */
export const AI_SETTING_KEYS = [
  "AI_COST_OUTLINE",
  "AI_COST_MODULE",
  "AI_COST_QUIZ",
  "AI_COST_EXAM",
  "AI_COST_COVER",
  "AI_LIMIT_TENANT_PER_MINUTE",
  "AI_LIMIT_TENANT_PER_DAY",
  "AI_LIMIT_USER_PER_MINUTE",
  "AI_LIMIT_USER_PER_DAY",
] as const;
export type AiSettingKey = (typeof AI_SETTING_KEYS)[number];

type LimitField = keyof AiSettings["limits"];
type Path = { group: "costs"; field: AiGenerationKind } | { group: "limits"; field: LimitField };

const PATH_BY_KEY: Record<AiSettingKey, Path> = {
  AI_COST_OUTLINE: { group: "costs", field: "outline" },
  AI_COST_MODULE: { group: "costs", field: "module" },
  AI_COST_QUIZ: { group: "costs", field: "quiz" },
  AI_COST_EXAM: { group: "costs", field: "exam" },
  AI_COST_COVER: { group: "costs", field: "cover" },
  AI_LIMIT_TENANT_PER_MINUTE: { group: "limits", field: "tenantPerMinute" },
  AI_LIMIT_TENANT_PER_DAY: { group: "limits", field: "tenantPerDay" },
  AI_LIMIT_USER_PER_MINUTE: { group: "limits", field: "userPerMinute" },
  AI_LIMIT_USER_PER_DAY: { group: "limits", field: "userPerDay" },
};

export class InvalidAiSettingError extends DomainError {
  readonly code = "PARAMETRE_IA_INVALIDE";
}

export interface StoredAiSettingRow {
  key: string;
  value: string;
  effectiveFrom: Date;
}

/** Modification partielle : seuls les champs fournis sont changés. */
export interface AiSettingsPatch {
  costs?: Partial<Record<AiGenerationKind, number>>;
  limits?: Partial<AiSettings["limits"]>;
}

function validCost(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_AI_COST;
}

/** Une limite vaut au moins 1 : couper la génération se fait par la clé API, pas par ce paramètre. */
function validLimit(value: unknown): value is number {
  return (
    typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_AI_LIMIT
  );
}

function cloneDefaults(): AiSettings {
  return { costs: { ...DEFAULT_AI_SETTINGS.costs }, limits: { ...DEFAULT_AI_SETTINGS.limits } };
}

/** Pour chaque clé, la ligne la plus récente dont la date d'effet est passée ; valeur illisible : défaut. */
export function resolveAiSettings(rows: readonly StoredAiSettingRow[], at: Date): AiSettings {
  const result = cloneDefaults();
  for (const key of AI_SETTING_KEYS) {
    const current = rows
      .filter((row) => row.key === key && row.effectiveFrom.getTime() <= at.getTime())
      .sort((a, b) => b.effectiveFrom.getTime() - a.effectiveFrom.getTime())[0];
    if (!current) continue;
    const path = PATH_BY_KEY[key];
    const value = Number(current.value);
    if (path.group === "costs" && validCost(value)) result.costs[path.field] = value;
    if (path.group === "limits" && validLimit(value)) result.limits[path.field] = value;
  }
  return result;
}

export interface AiSettingChange {
  key: AiSettingKey;
  value: number;
}

/** Valide la modification et renvoie les seules lignes à écrire (valeurs différentes de l'actuel). */
export function planAiSettingsChange(
  current: AiSettings,
  patch: AiSettingsPatch,
): AiSettingChange[] {
  const changes: AiSettingChange[] = [];
  for (const key of AI_SETTING_KEYS) {
    const path = PATH_BY_KEY[key];
    const candidate =
      path.group === "costs" ? patch.costs?.[path.field] : patch.limits?.[path.field];
    if (candidate === undefined) continue;
    if (path.group === "costs") {
      if (!validCost(candidate)) {
        throw new InvalidAiSettingError(
          `Le coût « ${AI_KIND_LABELS[path.field]} » doit être un entier entre 0 et ${MAX_AI_COST}.`,
        );
      }
      if (candidate !== current.costs[path.field]) changes.push({ key, value: candidate });
    } else {
      if (!validLimit(candidate)) {
        throw new InvalidAiSettingError(
          `La limite « ${path.field} » doit être un entier entre 1 et ${MAX_AI_LIMIT}.`,
        );
      }
      if (candidate !== current.limits[path.field]) changes.push({ key, value: candidate });
    }
  }
  return changes;
}
