/**
 * Échafaudage de facturation électronique (DGI) : AUCUNE certification n'est revendiquée. Voir
 * docs/facturation-electronique.md pour ce qui reste à faire avant une vraie intégration.
 * Doit rester cohérent avec l'enum Prisma EInvoiceStatus.
 * NOT_TRANSMITTED = non transmise (transmission désactivée) ; PENDING = en attente de (re)transmission ;
 * ACCEPTED = acceptée par l'administration ; REJECTED = rejetée ou abandonnée.
 */
export type EInvoiceStatus = "NOT_TRANSMITTED" | "PENDING" | "ACCEPTED" | "REJECTED";

export const EINVOICE_STATUS_LABELS_FR: Record<EInvoiceStatus, string> = {
  NOT_TRANSMITTED: "Non transmise",
  PENDING: "En attente",
  ACCEPTED: "Acceptée",
  REJECTED: "Rejetée",
};

/** Identification fiscale d'une partie (vendeur ou acheteur). */
export interface EInvoiceParty {
  name: string;
  /** Numéro d'identification fiscale (NIF). */
  taxId: string | null;
  /** Registre du commerce et du crédit mobilier (RCCM). */
  rccm: string | null;
  address: string | null;
}

export interface EInvoicePayload {
  /** Absent = facture de vente. Un avoir porte le numéro de la facture d'origine dans `originalInvoiceNumber`. */
  documentType?: "INVOICE" | "CREDIT_NOTE";
  originalInvoiceNumber?: string;
  invoiceNumber: string;
  issuedAt: Date;
  currency: string;
  netAmount: number;
  vatAmount: number;
  vatRateBp: number;
  totalAmount: number;
  description: string;
  seller: EInvoiceParty;
  buyer: EInvoiceParty;
}

export type EInvoiceSubmission =
  | { outcome: "ACCEPTED"; reference: string }
  /** Rejet définitif de l'administration (données invalides) : inutile de réessayer sans correction. */
  | { outcome: "REJECTED"; reason: string }
  /** Panne temporaire (réseau, indisponibilité) : à réessayer. */
  | { outcome: "RETRY"; reason: string };

export interface EInvoicePort {
  /** Faux par défaut : tant qu'aucun adaptateur réel n'est branché, rien n'est transmis. */
  isEnabled(): boolean;
  submit(payload: EInvoicePayload): Promise<EInvoiceSubmission>;
}

export const EINVOICE_PORT = Symbol("EINVOICE_PORT");

/** Nombre maximal de tentatives avant abandon (statut REJECTED, reprise manuelle possible par l'Admin). */
export const EINVOICE_MAX_ATTEMPTS = 6;

/** Délai avant la prochaine tentative : 5 min, 10 min, 20 min... plafonné à 6 h (attemptsDone >= 1). */
export function nextEInvoiceDelayMs(attemptsDone: number): number {
  const exponent = Math.min(Math.max(attemptsDone, 1) - 1, 10);
  return Math.min(5 * 60_000 * 2 ** exponent, 6 * 60 * 60_000);
}

export interface EInvoiceTransition {
  status: EInvoiceStatus;
  reference: string | null;
  error: string | null;
  attempts: number;
  nextAttemptAt: Date | null;
  submittedAt: Date | null;
}

/** Issue d'une tentative : statut suivant, compteur et prochaine échéance. Fonction pure, sans effet de bord. */
export function applySubmissionResult(
  previousAttempts: number,
  result: EInvoiceSubmission,
  now: Date,
): EInvoiceTransition {
  const attempts = previousAttempts + 1;
  if (result.outcome === "ACCEPTED") {
    return {
      status: "ACCEPTED",
      reference: result.reference,
      error: null,
      attempts,
      nextAttemptAt: null,
      submittedAt: now,
    };
  }
  if (result.outcome === "REJECTED") {
    return {
      status: "REJECTED",
      reference: null,
      error: result.reason,
      attempts,
      nextAttemptAt: null,
      submittedAt: now,
    };
  }
  if (attempts >= EINVOICE_MAX_ATTEMPTS) {
    return {
      status: "REJECTED",
      reference: null,
      error: `Abandon après ${attempts} tentatives : ${result.reason}`,
      attempts,
      nextAttemptAt: null,
      submittedAt: null,
    };
  }
  return {
    status: "PENDING",
    reference: null,
    error: result.reason,
    attempts,
    nextAttemptAt: new Date(now.getTime() + nextEInvoiceDelayMs(attempts)),
    submittedAt: null,
  };
}
