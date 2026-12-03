import { z } from "zod";

export const AI_KINDS = ["outline", "module", "quiz", "exam", "cover"] as const;
export type AiKind = (typeof AI_KINDS)[number];

export const AI_KIND_LABELS: Record<AiKind, string> = {
  outline: "Plan de formation",
  module: "Module (leçons, ressources, quiz)",
  quiz: "Quiz d'un module",
  exam: "Examen final",
  cover: "Image de couverture",
};

export const AI_LIMIT_LABELS = {
  tenantPerMinute: "Par entreprise et par minute",
  tenantPerDay: "Par entreprise et par jour",
  userPerMinute: "Par utilisateur et par minute",
  userPerDay: "Par utilisateur et par jour",
} as const;
export type AiLimitKey = keyof typeof AI_LIMIT_LABELS;
export const AI_LIMIT_KEYS = Object.keys(AI_LIMIT_LABELS) as AiLimitKey[];

const costsSchema = z.object({
  outline: z.number(),
  module: z.number(),
  quiz: z.number(),
  exam: z.number(),
  cover: z.number(),
});
const limitsSchema = z.object({
  tenantPerMinute: z.number(),
  tenantPerDay: z.number(),
  userPerMinute: z.number(),
  userPerDay: z.number(),
});
const settingsSchema = z.object({ costs: costsSchema, limits: limitsSchema });
export type AiSettings = z.infer<typeof settingsSchema>;

/** GET /admin/ai-content-settings */
export const aiSettingsResponseSchema = z.object({
  settings: settingsSchema,
  defaults: settingsSchema,
  bounds: z.object({ maxCost: z.number(), maxLimit: z.number() }),
});
export type AiSettingsResponse = z.infer<typeof aiSettingsResponseSchema>;

/** GET /admin/ai-content-settings/revenue */
export const aiRevenueSchema = z.object({
  months: z.array(z.object({ month: z.string(), credits: z.number(), generations: z.number() })),
  totalCredits: z.number(),
});
export type AiRevenue = z.infer<typeof aiRevenueSchema>;

export interface AiSettingsPatch {
  costs?: Partial<AiSettings["costs"]>;
  limits?: Partial<AiSettings["limits"]>;
}

/** Valeurs du formulaire : tout est saisi en texte puis validé (messages en français). */
export type AiSettingsFormValues = Record<AiKind | AiLimitKey, string>;

export function toFormValues(settings: AiSettings): AiSettingsFormValues {
  return {
    outline: String(settings.costs.outline),
    module: String(settings.costs.module),
    quiz: String(settings.costs.quiz),
    exam: String(settings.costs.exam),
    cover: String(settings.costs.cover),
    tenantPerMinute: String(settings.limits.tenantPerMinute),
    tenantPerDay: String(settings.limits.tenantPerDay),
    userPerMinute: String(settings.limits.userPerMinute),
    userPerDay: String(settings.limits.userPerDay),
  };
}

export function buildAiSettingsFormSchema(bounds: { maxCost: number; maxLimit: number }) {
  const cost = z
    .string()
    .trim()
    .regex(/^\d+$/, "Saisissez un nombre entier de crédits (0 pour gratuit).")
    .refine((v) => Number(v) <= bounds.maxCost, `Maximum ${bounds.maxCost} crédits.`);
  const limit = z
    .string()
    .trim()
    .regex(/^\d+$/, "Saisissez un nombre entier.")
    .refine((v) => Number(v) >= 1, "La limite doit être d'au moins 1.")
    .refine((v) => Number(v) <= bounds.maxLimit, `Maximum ${bounds.maxLimit}.`);
  return z.object({
    outline: cost,
    module: cost,
    quiz: cost,
    exam: cost,
    cover: cost,
    tenantPerMinute: limit,
    tenantPerDay: limit,
    userPerMinute: limit,
    userPerDay: limit,
  });
}

/** Ne renvoie que les champs modifiés. */
export function buildAiSettingsPatch(
  current: AiSettings,
  values: AiSettingsFormValues,
): AiSettingsPatch {
  const patch: AiSettingsPatch = {};
  for (const kind of AI_KINDS) {
    const next = Number(values[kind]);
    if (next !== current.costs[kind]) (patch.costs ??= {})[kind] = next;
  }
  for (const key of AI_LIMIT_KEYS) {
    const next = Number(values[key]);
    if (next !== current.limits[key]) (patch.limits ??= {})[key] = next;
  }
  return patch;
}
