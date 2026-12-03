/** Régime de TVA : le prix encaissé est TTC (INCLUSIVE) ou HT avec TVA en sus (EXCLUSIVE). */
export type VatMode = "INCLUSIVE" | "EXCLUSIVE";

export const VAT_MODES: readonly VatMode[] = ["INCLUSIVE", "EXCLUSIVE"];

/** Taux en points de base (1800 = 18 %) : entier, aucun flottant. */
export const MAX_VAT_RATE_BP = 10_000;

export interface TaxSettings {
  /** Faux : aucune TVA n'est appliquée (franchise) et la mention légale éventuelle est reprise telle quelle. */
  enabled: boolean;
  /** Taux global par défaut, en points de base. */
  defaultRateBp: number;
  /** Taux par pays (code ISO 3166-1 alpha-2 en majuscules), prioritaire sur le taux global. */
  countryRatesBp: Readonly<Record<string, number>>;
  mode: VatMode;
  /** Mention légale imprimée sur la facture (ex. numéro de TVA, article de loi de franchise). */
  legalNote: string;
}

/** Défauts sûrs : aucune TVA revendiquée tant que l'Admin ne l'a pas paramétrée. */
export const DEFAULT_TAX_SETTINGS: TaxSettings = {
  enabled: false,
  defaultRateBp: 0,
  countryRatesBp: {},
  mode: "INCLUSIVE",
  legalNote: "",
};

export interface VatBreakdown {
  /** Hors taxe. */
  net: number;
  vat: number;
  /** Toutes taxes comprises. */
  gross: number;
  rateBp: number;
  mode: VatMode;
}

/** Taux applicable à un pays : taux du pays, sinon taux global ; 0 si la TVA est désactivée. */
export function resolveVatRateBp(
  settings: TaxSettings,
  countryCode: string | null | undefined,
): number {
  if (!settings.enabled) return 0;
  const country = countryCode?.trim().toUpperCase();
  const specific = country ? settings.countryRatesBp[country] : undefined;
  return specific ?? settings.defaultRateBp;
}

/** Division entière arrondie à l'unité la plus proche (demi vers le haut), sur des entiers positifs. */
function roundedDivision(numerator: number, denominator: number): number {
  return Math.floor((2 * numerator + denominator) / (2 * denominator));
}

/**
 * Calcul de la TVA sur un montant en plus petite unité (XOF : l'unité). Arithmétique entière uniquement.
 * INCLUSIVE : `amount` est le TTC, la TVA est extraite (vat = amount x taux / (10000 + taux)), net = amount - vat.
 * EXCLUSIVE : `amount` est le HT, la TVA est ajoutée (vat = amount x taux / 10000), gross = amount + vat.
 * Invariant : net + vat = gross, toujours.
 */
export function computeVat(amount: number, rateBp: number, mode: VatMode): VatBreakdown {
  if (!Number.isInteger(amount) || amount < 0)
    throw new RangeError("Le montant doit être un entier positif ou nul.");
  if (!Number.isInteger(rateBp) || rateBp < 0 || rateBp > MAX_VAT_RATE_BP) {
    throw new RangeError("Le taux de TVA doit être un entier de points de base entre 0 et 10000.");
  }
  if (rateBp === 0) return { net: amount, vat: 0, gross: amount, rateBp, mode };
  if (mode === "INCLUSIVE") {
    const vat = roundedDivision(amount * rateBp, 10_000 + rateBp);
    return { net: amount - vat, vat, gross: amount, rateBp, mode };
  }
  const vat = roundedDivision(amount * rateBp, 10_000);
  return { net: amount, vat, gross: amount + vat, rateBp, mode };
}

/** Taux affiché « 18 % » ou « 5,5 % » à partir des points de base. */
export function formatVatRate(rateBp: number): string {
  const percent = rateBp / 100;
  return `${Number.isInteger(percent) ? percent : String(percent).replace(".", ",")} %`;
}

/** Texte de la ligne de TVA d'une facture, avec la mention légale si elle existe. */
export function describeVat(breakdown: VatBreakdown, legalNote: string): string {
  const base =
    breakdown.rateBp === 0 ? "TVA non applicable" : `TVA ${formatVatRate(breakdown.rateBp)}`;
  return legalNote.trim() ? `${base}. ${legalNote.trim()}` : base;
}

/**
 * Décompose un montant DÉJÀ ENCAISSÉ (toujours TTC pour l'acheteur) en HT, TVA et TTC, de façon cohérente avec le
 * montant demandé au paiement :
 * - INCLUSIVE : le montant encaissé est le TTC, la TVA en est extraite ;
 * - EXCLUSIVE : le montant encaissé valait HT + TVA (voir `computeVat`) ; on retrouve le HT d'origine pour que la
 *   facture montre exactement le prix affiché (aucun écart d'arrondi). Si aucun HT ne reproduit ce montant (réglage de
 *   TVA modifié entre le paiement et l'émission), repli sur l'extraction depuis le TTC.
 * Invariant : net + vat = gross = montant encaissé.
 */
export function breakdownFromCharged(charged: number, rateBp: number, mode: VatMode): VatBreakdown {
  if (mode === "INCLUSIVE" || rateBp === 0) return computeVat(charged, rateBp, "INCLUSIVE");
  const approximate = charged - roundedDivision(charged * rateBp, 10_000 + rateBp);
  for (const delta of [0, -1, 1, -2, 2]) {
    const net = approximate + delta;
    if (net < 0) continue;
    const candidate = computeVat(net, rateBp, "EXCLUSIVE");
    if (candidate.gross === charged) return candidate;
  }
  return computeVat(charged, rateBp, "INCLUSIVE");
}
