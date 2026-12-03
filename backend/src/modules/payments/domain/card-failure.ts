/**
 * ENT-03 : échec d'un prélèvement automatique sur la carte mémorisée d'une entreprise. Fonctions pures : le motif de
 * refus renvoyé par le fournisseur (texte libre, ex. `gateway_response` de Paystack) est classé pour décider d'oublier
 * ou non la carte. Aucun prélèvement n'est jamais retenté sur une carte oubliée : l'entreprise paie par lien.
 */

/** Préfixe de la référence des prélèvements automatiques : les distingue des paiements par lien (même type et même moyen). */
export const SAVED_CARD_CHARGE_PREFIX = "autocharge_";

export function isSavedCardChargeReference(reference: string): boolean {
  return reference.startsWith(SAVED_CARD_CHARGE_PREFIX);
}

/**
 * - PERMANENT : la carte ne pourra plus jamais être prélevée (expirée, perdue, volée, fermée, autorisation révoquée).
 * - INSUFFICIENT_FUNDS : provision insuffisante, souvent passagère.
 * - TEMPORARY : tout autre refus (refus générique de la banque, erreur réseau ou du fournisseur).
 */
export type CardFailureKind = "PERMANENT" | "INSUFFICIENT_FUNDS" | "TEMPORARY";

const PERMANENT_PATTERNS: readonly RegExp[] = [
  /expir/i,
  /stolen|\bvol[ée]e?\b/i,
  /\blost\b|\bperdue?\b/i,
  /pick[\s-]?up/i,
  /fraud/i,
  /restricted|restreinte?/i,
  /invalid\s+(card|account|authorization|authorisation)/i,
  /(card|account|compte|carte)\s+(is\s+)?(closed|cancell?ed|inactive|blocked|bloqu[ée]e?|ferm[ée]e?)/i,
  /authori[sz]ation\s+(has\s+been\s+)?(revoked|invalid|not\s+found|expired)/i,
  /not\s+permitted|do\s+not\s+retry|transaction\s+not\s+allowed/i,
];

const INSUFFICIENT_FUNDS_PATTERNS: readonly RegExp[] = [
  /insufficient/i,
  /not\s+enough/i,
  /low\s+balance/i,
  /provision\s+insuffisante|solde\s+insuffisant|fonds\s+insuffisants/i,
];

export function classifyCardFailure(reason: string | null | undefined): CardFailureKind {
  const text = (reason ?? "").trim();
  if (!text) return "TEMPORARY";
  if (PERMANENT_PATTERNS.some((pattern) => pattern.test(text))) return "PERMANENT";
  if (INSUFFICIENT_FUNDS_PATTERNS.some((pattern) => pattern.test(text))) return "INSUFFICIENT_FUNDS";
  return "TEMPORARY";
}

/** Nombre d'échecs consécutifs à partir duquel la carte est oubliée, selon la nature du refus. */
export const FORGET_CARD_AFTER: Readonly<Record<CardFailureKind, number>> = {
  PERMANENT: 1,
  INSUFFICIENT_FUNDS: 2,
  TEMPORARY: 3,
};

/** `consecutiveFailures` compte l'échec qui vient d'être enregistré. */
export function shouldForgetCard(kind: CardFailureKind, consecutiveFailures: number): boolean {
  return consecutiveFailures >= FORGET_CARD_AFTER[kind];
}

/** Raison de l'oubli de la carte, pour le message envoyé à l'entreprise. */
export type CardRemovalReason = "PERMANENT" | "REPEATED";

export function removalReason(kind: CardFailureKind): CardRemovalReason {
  return kind === "PERMANENT" ? "PERMANENT" : "REPEATED";
}
