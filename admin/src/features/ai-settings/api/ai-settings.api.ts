import { aiRevenueSchema, aiSettingsResponseSchema } from "../schemas/ai-settings.schema";
import type { AiRevenue, AiSettingsPatch, AiSettingsResponse } from "../schemas/ai-settings.schema";

import { apiClient } from "@/lib/api-client";

/** GET /admin/ai-content-settings : coûts, limites, valeurs par défaut et bornes. */
export async function fetchAiSettings(): Promise<AiSettingsResponse> {
  return aiSettingsResponseSchema.parse(await apiClient.get<unknown>("/admin/ai-content-settings"));
}

/** PUT /admin/ai-content-settings : seuls les champs fournis sont modifiés (futures générations). */
export async function updateAiSettings(patch: AiSettingsPatch): Promise<unknown> {
  return apiClient.put<unknown, AiSettingsPatch>("/admin/ai-content-settings", patch);
}

/** GET /admin/ai-content-settings/revenue : crédits consommés par les générations, par mois. */
export async function fetchAiRevenue(): Promise<AiRevenue> {
  return aiRevenueSchema.parse(await apiClient.get<unknown>("/admin/ai-content-settings/revenue"));
}
