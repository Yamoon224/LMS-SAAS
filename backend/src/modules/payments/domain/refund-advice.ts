import type { RefundRules } from "./compliance-settings";

/** Recommandation affichée à l'Admin et à l'entreprise. Jamais exécutée automatiquement : c'est un aide à la décision. */
export type RefundRecommendation = "APPROUVER" | "REFUSER" | "REVUE_MANUELLE";

export type RefundCheckCode =
  | "PAYMENT_CONFIRMED"
  | "NOT_ALREADY_REFUNDED"
  | "AMOUNT_WITHIN_PAID"
  | "WITHIN_DELAY"
  | "PROGRESS_BELOW_LIMIT"
  | "NO_ASSESSMENT_SUBMITTED"
  | "NO_CERTIFICATE"
  | "LEARNER_CAP_NOT_REACHED";

export interface RefundCheck {
  code: RefundCheckCode;
  ok: boolean;
  /** Bloquant : un échec impose REFUSER (fait objectif), sinon REVUE_MANUELLE (appréciation humaine). */
  blocking: boolean;
  detail: string;
}

export interface RefundAdvice {
  recommendation: RefundRecommendation;
  checks: RefundCheck[];
  /** Libellés courts des contrôles en échec (pour l'affichage). */
  failedReasons: string[];
}

export interface RefundAdviceInput {
  paymentStatus: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  paymentAmount: number;
  /** Montant déjà remboursé ou accepté sur ce paiement (hors la demande évaluée). */
  alreadyRefundedAmount: number;
  requestedAmount: number;
  paidAt: Date;
  evaluatedAt: Date;
  completedLessons: number;
  totalLessons: number;
  submittedAssessmentAttempts: number;
  certificateIssued: boolean;
  /** Remboursements déjà accordés (acceptés ou effectués) à ce même apprenant sur les 12 derniers mois. */
  learnerRefundsLast12Months: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Contrôles automatiques d'une demande de remboursement, en règle pure.
 * Bloquants (REFUSER) : paiement non confirmé, déjà remboursé, montant demandé supérieur au solde remboursable.
 * Non bloquants (REVUE_MANUELLE si un seul échoue) : délai, progression, évaluations soumises, certificat, plafond
 * par apprenant. Tout vert : APPROUVER. La progression se compare en entiers (aucun arrondi flottant).
 */
export function adviseRefund(input: RefundAdviceInput, rules: RefundRules): RefundAdvice {
  const totalLessons = Math.max(0, input.totalLessons);
  const completed = Math.max(0, input.completedLessons);
  const refundable = Math.max(0, input.paymentAmount - input.alreadyRefundedAmount);
  const elapsedDays = Math.floor((input.evaluatedAt.getTime() - input.paidAt.getTime()) / DAY_MS);
  const progressOk =
    totalLessons === 0 || completed * 100 < rules.maxProgressPercent * totalLessons;
  const progressPercent =
    totalLessons === 0 ? 0 : Math.min(100, Math.floor((completed * 100) / totalLessons));

  const checks: RefundCheck[] = [
    {
      code: "PAYMENT_CONFIRMED",
      ok: input.paymentStatus === "SUCCEEDED" || input.paymentStatus === "PARTIALLY_REFUNDED",
      blocking: true,
      detail: "Le paiement doit être confirmé par le fournisseur.",
    },
    {
      code: "NOT_ALREADY_REFUNDED",
      ok: input.paymentStatus !== "REFUNDED" && refundable > 0,
      blocking: true,
      detail: "Le paiement ne doit pas être déjà intégralement remboursé.",
    },
    {
      code: "AMOUNT_WITHIN_PAID",
      ok: input.requestedAmount > 0 && input.requestedAmount <= refundable,
      blocking: true,
      detail: `Le montant demandé (${input.requestedAmount}) ne doit pas dépasser le solde remboursable (${refundable}).`,
    },
    {
      code: "WITHIN_DELAY",
      ok: input.evaluatedAt.getTime() - input.paidAt.getTime() <= rules.maxDays * DAY_MS,
      blocking: false,
      detail: `Demande ${elapsedDays} jour(s) après l'achat, délai maximal ${rules.maxDays} jour(s).`,
    },
    {
      code: "PROGRESS_BELOW_LIMIT",
      ok: progressOk,
      blocking: false,
      detail: `Progression ${progressPercent} %, limite strictement inférieure à ${rules.maxProgressPercent} %.`,
    },
    {
      code: "NO_ASSESSMENT_SUBMITTED",
      ok: input.submittedAssessmentAttempts <= 0,
      blocking: false,
      detail: `${Math.max(0, input.submittedAssessmentAttempts)} tentative(s) de quiz ou d'examen soumise(s).`,
    },
    {
      code: "NO_CERTIFICATE",
      ok: !input.certificateIssued,
      blocking: false,
      detail: input.certificateIssued
        ? "Un certificat a été délivré."
        : "Aucun certificat délivré.",
    },
    {
      code: "LEARNER_CAP_NOT_REACHED",
      ok: input.learnerRefundsLast12Months < rules.maxPerLearnerYear,
      blocking: false,
      detail: `${input.learnerRefundsLast12Months} remboursement(s) sur 12 mois, plafond ${rules.maxPerLearnerYear}.`,
    },
  ];

  const failed = checks.filter((check) => !check.ok);
  const recommendation: RefundRecommendation = failed.some((check) => check.blocking)
    ? "REFUSER"
    : failed.length > 0
      ? "REVUE_MANUELLE"
      : "APPROUVER";
  return { recommendation, checks, failedReasons: failed.map((check) => check.detail) };
}
