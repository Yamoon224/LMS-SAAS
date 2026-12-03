import { z } from "zod";

/** Doit rester cohérent avec RefundRequestStatus (backend/.../payments/domain/refund-request.ts). */
export const refundStatusSchema = z.enum(["REQUESTED", "ACCEPTED", "REFUNDED", "REJECTED"]);
export type RefundStatus = z.infer<typeof refundStatusSchema>;

export const REFUND_STATUS_LABELS: Record<RefundStatus, string> = {
  REQUESTED: "À examiner (entreprise)",
  ACCEPTED: "À rembourser",
  REFUNDED: "Remboursées",
  REJECTED: "Refusées",
};

export const REFUND_STATUS_ORDER: RefundStatus[] = [
  "ACCEPTED",
  "REQUESTED",
  "REFUNDED",
  "REJECTED",
];

/** Aide à la décision calculée par le serveur ; jamais exécutée automatiquement. */
export const refundAdviceSchema = z.object({
  recommendation: z.enum(["APPROUVER", "REFUSER", "REVUE_MANUELLE"]),
  checks: z.array(
    z.object({ code: z.string(), ok: z.boolean(), blocking: z.boolean(), detail: z.string() }),
  ),
  failedReasons: z.array(z.string()),
});
export type RefundAdvice = z.infer<typeof refundAdviceSchema>;

export const REFUND_RECOMMENDATION_LABELS: Record<RefundAdvice["recommendation"], string> = {
  APPROUVER: "Approuver",
  REFUSER: "Refuser",
  REVUE_MANUELLE: "Revue manuelle",
};

/** GET /admin/refunds?status= - suivi des demandes de remboursement (ADM-26). */
export const refundRequestSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  amount: z.number(),
  currency: z.string(),
  reason: z.string().nullable(),
  decisionNote: z.string().nullable(),
  status: refundStatusSchema,
  requestedAt: z.coerce.date(),
  resolvedAt: z.coerce.date().nullable(),
  courseTitle: z.string(),
  learnerName: z.string(),
  learnerEmail: z.string(),
  /** Absente pour une demande déjà tranchée (remboursée ou refusée). */
  advice: refundAdviceSchema.nullish(),
});
export type RefundRequest = z.infer<typeof refundRequestSchema>;
