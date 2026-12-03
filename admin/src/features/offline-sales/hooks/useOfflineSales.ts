import { useQuery } from "@tanstack/react-query";

import { fetchOfflineSales } from "../api/offline-sales.api";
import type { OfflineSalesFilters } from "../schemas/offline-sales.schema";

export function useOfflineSales(filters: OfflineSalesFilters) {
  return useQuery({
    queryKey: ["offline-sales", filters] as const,
    queryFn: () => fetchOfflineSales(filters),
  });
}
