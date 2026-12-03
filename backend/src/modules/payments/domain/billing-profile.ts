/** Informations de facturation facultatives d'un apprenant, reprises sur ses factures de vente de formation. */
export interface BillingProfile {
  /** Raison sociale : si renseignée, elle remplace le nom de la personne sur la facture. */
  companyName: string | null;
  /** Numéro d'identification fiscale (NIF) de l'acheteur. */
  taxId: string | null;
  address: string | null;
}

export const EMPTY_BILLING_PROFILE: BillingProfile = {
  companyName: null,
  taxId: null,
  address: null,
};

export const BILLING_NAME_MAX = 160;
export const BILLING_TAX_ID_MAX = 40;
export const BILLING_ADDRESS_MAX = 300;

/** Lettres, chiffres et séparateurs usuels des identifiants fiscaux ; aucun caractère de contrôle ni balise. */
const TAX_ID_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} ./-]*$/u;

export interface BillingProfileInput {
  companyName?: string | null;
  taxId?: string | null;
  address?: string | null;
}

export type BillingProfileValidation =
  | { ok: true; profile: BillingProfile }
  | { ok: false; field: keyof BillingProfile; message: string };

function clean(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  // Espaces multiples et retours à la ligne ramenés à un seul espace : une ligne d'identité reste sur une ligne.
  const collapsed = value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return collapsed === "" ? null : collapsed;
}

/** Normalise et valide un profil de facturation. Tous les champs sont facultatifs ; un champ vide est effacé. */
export function normalizeBillingProfile(input: BillingProfileInput): BillingProfileValidation {
  const companyName = clean(input.companyName);
  const taxId = clean(input.taxId);
  const address = clean(input.address);

  if (companyName && companyName.length > BILLING_NAME_MAX)
    return {
      ok: false,
      field: "companyName",
      message: `La raison sociale dépasse ${BILLING_NAME_MAX} caractères.`,
    };
  if (taxId) {
    if (taxId.length > BILLING_TAX_ID_MAX)
      return {
        ok: false,
        field: "taxId",
        message: `Le NIF dépasse ${BILLING_TAX_ID_MAX} caractères.`,
      };
    if (!TAX_ID_PATTERN.test(taxId))
      return {
        ok: false,
        field: "taxId",
        message: "Le NIF contient des caractères non autorisés.",
      };
  }
  if (address && address.length > BILLING_ADDRESS_MAX)
    return {
      ok: false,
      field: "address",
      message: `L'adresse dépasse ${BILLING_ADDRESS_MAX} caractères.`,
    };

  return { ok: true, profile: { companyName, taxId, address } };
}
