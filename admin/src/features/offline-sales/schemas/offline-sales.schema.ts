import { z } from "zod";

export const offlineSaleStatusSchema = z.enum([
  "PENDING_VALIDATION",
  "ACTIVE",
  "COMPLETED",
  "EXPIRED",
  "SUSPENDED",
  "REFUSED",
]);
export type OfflineSaleStatus = z.infer<typeof offlineSaleStatusSchema>;

export const OFFLINE_SALE_STATUS_LABELS: Record<OfflineSaleStatus, string> = {
  PENDING_VALIDATION: "En attente de validation",
  ACTIVE: "Confirmée",
  COMPLETED: "Confirmée (terminée)",
  EXPIRED: "Confirmée (expirée)",
  SUSPENDED: "Confirmée (suspendue)",
  REFUSED: "Refusée",
};

export const offlineSaleRowSchema = z.object({
  enrollmentId: z.string(),
  tenantId: z.string(),
  tenantName: z.string(),
  courseTitle: z.string(),
  learnerName: z.string(),
  learnerEmail: z.string(),
  status: offlineSaleStatusSchema,
  reference: z.string().nullable(),
  declaredAmount: z.number(),
  currency: z.string(),
  refusalReason: z.string().nullable(),
  createdAt: z.string(),
});
export type OfflineSaleRow = z.infer<typeof offlineSaleRowSchema>;

export const offlineSalesTotalsSchema = z.object({
  currency: z.string(),
  confirmedCount: z.number(),
  confirmedAmount: z.number(),
  pendingCount: z.number(),
  pendingAmount: z.number(),
  refusedCount: z.number(),
});

export const offlineSalesRegisterSchema = z.object({
  rows: offlineSaleRowSchema.array(),
  totals: offlineSalesTotalsSchema.array(),
});
export type OfflineSalesRegister = z.infer<typeof offlineSalesRegisterSchema>;

export interface OfflineSalesFilters {
  status: OfflineSaleStatus | "";
  days: number;
}
