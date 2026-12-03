import { useQuery } from "@tanstack/react-query";

import { fetchSaleInvoices } from "../api/sale-invoices.api";

export function useSaleInvoices() {
  return useQuery({ queryKey: ["sale-invoices"], queryFn: fetchSaleInvoices });
}
