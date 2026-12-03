import { z } from "zod";

export const VAT_MODE_LABELS = {
  INCLUSIVE: "Prix TTC (la TVA est incluse dans le prix payé)",
  EXCLUSIVE: "Prix HT (la TVA s'ajoute au prix)",
} as const;
export type VatMode = keyof typeof VAT_MODE_LABELS;

const taxSchema = z.object({
  enabled: z.boolean(),
  defaultRateBp: z.number(),
  countryRatesBp: z.record(z.string(), z.number()),
  mode: z.enum(["INCLUSIVE", "EXCLUSIVE"]),
  legalNote: z.string(),
});
const refundSchema = z.object({
  maxDays: z.number(),
  maxProgressPercent: z.number(),
  maxPerLearnerYear: z.number(),
});
const settingsSchema = z.object({ tax: taxSchema, refund: refundSchema });
export type ComplianceSettings = z.infer<typeof settingsSchema>;

/** GET /admin/compliance-settings : réglages en vigueur et défauts sûrs. */
export const complianceResponseSchema = z.object({
  settings: settingsSchema,
  defaults: settingsSchema,
});
export type ComplianceResponse = z.infer<typeof complianceResponseSchema>;

export const eInvoiceStatusSchema = z.enum(["NOT_TRANSMITTED", "PENDING", "ACCEPTED", "REJECTED"]);
export type EInvoiceStatus = z.infer<typeof eInvoiceStatusSchema>;

export const E_INVOICE_STATUS_LABELS: Record<EInvoiceStatus, string> = {
  NOT_TRANSMITTED: "Non transmises",
  PENDING: "En attente",
  ACCEPTED: "Acceptées",
  REJECTED: "Rejetées ou abandonnées",
};

/** GET /admin/einvoices : état de l'adaptateur, compteurs par statut et factures du statut demandé. */
export const eInvoicesSchema = z.object({
  enabled: z.boolean(),
  counts: z.record(z.string(), z.number()),
  items: z.array(
    z.object({
      id: z.string(),
      tenantId: z.string(),
      number: z.string(),
      issuedAt: z.coerce.date(),
      currency: z.string(),
      totalAmount: z.number(),
      sellerName: z.string(),
      buyerName: z.string(),
      einvoiceStatus: eInvoiceStatusSchema,
      einvoiceError: z.string().nullable(),
      einvoiceAttempts: z.number(),
    }),
  ),
});
export type EInvoices = z.infer<typeof eInvoicesSchema>;

/** « 18 » ou « 5,5 » (pourcent) vers des points de base (1800, 550) ; null si invalide (0 à 100, 2 décimales). */
export function percentToBp(text: string): number | null {
  const normalized = text.trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(normalized)) return null;
  const percent = Number(normalized);
  return percent > 100 ? null : Math.round(percent * 100);
}

export function bpToPercentText(bp: number): string {
  const percent = bp / 100;
  return Number.isInteger(percent) ? String(percent) : String(percent).replace(".", ",");
}

/** « CI=18; SN=18 » (pourcent par pays) vers { CI: 1800, SN: 1800 } ; une erreur lisible sinon. */
export function parseCountryRatesText(
  text: string,
): { ok: true; rates: Record<string, number> } | { ok: false; error: string } {
  const rates: Record<string, number> = {};
  for (const part of text.split(/[;\n]/)) {
    const entry = part.trim();
    if (!entry) continue;
    const [country, rate] = entry.split("=").map((piece) => piece.trim());
    const code = country?.toUpperCase();
    const bp = percentToBp(rate ?? "");
    if (!code || !/^[A-Z]{2}$/.test(code) || bp === null) {
      return {
        ok: false,
        error: `Entrée invalide : « ${entry} ». Format attendu : CI=18 (code pays à 2 lettres, taux en %).`,
      };
    }
    rates[code] = bp;
  }
  return { ok: true, rates };
}

export function formatCountryRatesText(rates: Record<string, number>): string {
  return Object.entries(rates)
    .map(([country, bp]) => `${country}=${bpToPercentText(bp)}`)
    .join("; ");
}

export const complianceFormSchema = z
  .object({
    taxEnabled: z.boolean(),
    taxRate: z.string(),
    countryRates: z.string(),
    mode: z.enum(["INCLUSIVE", "EXCLUSIVE"]),
    legalNote: z.string().max(500, "500 caractères maximum."),
    refundMaxDays: z.string(),
    refundMaxProgress: z.string(),
    refundMaxPerLearnerYear: z.string(),
  })
  .superRefine((values, ctx) => {
    if (percentToBp(values.taxRate) === null) {
      ctx.addIssue({
        code: "custom",
        path: ["taxRate"],
        message: "Taux entre 0 et 100 %, 2 décimales au plus.",
      });
    }
    const countries = parseCountryRatesText(values.countryRates);
    if (!countries.ok)
      ctx.addIssue({ code: "custom", path: ["countryRates"], message: countries.error });
    const ints: Array<[keyof typeof values, number]> = [
      ["refundMaxDays", 365],
      ["refundMaxProgress", 100],
      ["refundMaxPerLearnerYear", 100],
    ];
    for (const [key, max] of ints) {
      const text = String(values[key]).trim();
      if (!/^\d+$/.test(text) || Number(text) > max) {
        ctx.addIssue({ code: "custom", path: [key], message: `Entier entre 0 et ${max}.` });
      }
    }
  });
export type ComplianceFormValues = z.infer<typeof complianceFormSchema>;

export function toFormValues(settings: ComplianceSettings): ComplianceFormValues {
  return {
    taxEnabled: settings.tax.enabled,
    taxRate: bpToPercentText(settings.tax.defaultRateBp),
    countryRates: formatCountryRatesText(settings.tax.countryRatesBp),
    mode: settings.tax.mode,
    legalNote: settings.tax.legalNote,
    refundMaxDays: String(settings.refund.maxDays),
    refundMaxProgress: String(settings.refund.maxProgressPercent),
    refundMaxPerLearnerYear: String(settings.refund.maxPerLearnerYear),
  };
}

export interface CompliancePatch {
  tax?: Partial<{
    enabled: boolean;
    defaultRateBp: number;
    countryRatesBp: Record<string, number>;
    mode: VatMode;
    legalNote: string;
  }>;
  refund?: Partial<ComplianceSettings["refund"]>;
}

/** Ne garde que les champs réellement modifiés (le serveur historise chaque changement). Valeurs déjà validées. */
export function buildCompliancePatch(
  current: ComplianceSettings,
  values: ComplianceFormValues,
): CompliancePatch {
  const tax: NonNullable<CompliancePatch["tax"]> = {};
  const refund: NonNullable<CompliancePatch["refund"]> = {};
  const rateBp = percentToBp(values.taxRate) ?? current.tax.defaultRateBp;
  const countries = parseCountryRatesText(values.countryRates);
  const countryRates = countries.ok ? countries.rates : current.tax.countryRatesBp;

  if (values.taxEnabled !== current.tax.enabled) tax.enabled = values.taxEnabled;
  if (rateBp !== current.tax.defaultRateBp) tax.defaultRateBp = rateBp;
  if (
    JSON.stringify(sortKeys(countryRates)) !== JSON.stringify(sortKeys(current.tax.countryRatesBp))
  ) {
    tax.countryRatesBp = countryRates;
  }
  if (values.mode !== current.tax.mode) tax.mode = values.mode;
  if (values.legalNote.trim() !== current.tax.legalNote) tax.legalNote = values.legalNote.trim();

  const maxDays = Number(values.refundMaxDays);
  const maxProgress = Number(values.refundMaxProgress);
  const maxPerYear = Number(values.refundMaxPerLearnerYear);
  if (maxDays !== current.refund.maxDays) refund.maxDays = maxDays;
  if (maxProgress !== current.refund.maxProgressPercent) refund.maxProgressPercent = maxProgress;
  if (maxPerYear !== current.refund.maxPerLearnerYear) refund.maxPerLearnerYear = maxPerYear;

  return {
    ...(Object.keys(tax).length > 0 && { tax }),
    ...(Object.keys(refund).length > 0 && { refund }),
  };
}

function sortKeys(record: Record<string, number>): Array<[string, number]> {
  return Object.entries(record).sort(([a], [b]) => a.localeCompare(b));
}
