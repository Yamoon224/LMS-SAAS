import { offlineSalesRegisterSchema } from "../schemas/offline-sales.schema";
import type { OfflineSalesFilters, OfflineSalesRegister } from "../schemas/offline-sales.schema";

import { apiClient } from "@/lib/api-client";

const DAY_MS = 24 * 60 * 60 * 1000;

/** GET /admin/offline-sales (permission wallet.view-all) : registre des ventes hors plateforme, 500 lignes au plus. */
export async function fetchOfflineSales(
  filters: OfflineSalesFilters,
): Promise<OfflineSalesRegister> {
  const params = new URLSearchParams({
    from: new Date(Date.now() - filters.days * DAY_MS).toISOString(),
  });
  if (filters.status) params.set("status", filters.status);
  return offlineSalesRegisterSchema.parse(
    await apiClient.get<unknown>(`/admin/offline-sales?${params.toString()}`),
  );
}
