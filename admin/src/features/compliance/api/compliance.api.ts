import { complianceResponseSchema, eInvoicesSchema } from "../schemas/compliance.schema";
import type {
  CompliancePatch,
  ComplianceResponse,
  EInvoices,
  EInvoiceStatus,
} from "../schemas/compliance.schema";

import { apiClient } from "@/lib/api-client";

/** GET /admin/compliance-settings : TVA et règles de contrôle des remboursements, avec les défauts. */
export async function fetchComplianceSettings(): Promise<ComplianceResponse> {
  return complianceResponseSchema.parse(await apiClient.get<unknown>("/admin/compliance-settings"));
}

/** PUT /admin/compliance-settings : seuls les champs fournis sont modifiés (futures factures et demandes). */
export async function updateComplianceSettings(patch: CompliancePatch): Promise<unknown> {
  return apiClient.put<unknown, CompliancePatch>("/admin/compliance-settings", patch);
}

/** GET /admin/einvoices?status= : état de l'adaptateur, compteurs et factures du statut demandé. */
export async function fetchEInvoices(status: EInvoiceStatus): Promise<EInvoices> {
  return eInvoicesSchema.parse(await apiClient.get<unknown>(`/admin/einvoices?status=${status}`));
}

/** POST /admin/einvoices/:id/retransmit : remet en file une facture rejetée ou abandonnée. */
export async function retransmitEInvoice(invoiceId: string): Promise<void> {
  await apiClient.post<void>(`/admin/einvoices/${encodeURIComponent(invoiceId)}/retransmit`);
}
