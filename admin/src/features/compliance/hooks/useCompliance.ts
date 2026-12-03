import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchComplianceSettings,
  fetchEInvoices,
  retransmitEInvoice,
  updateComplianceSettings,
} from "../api/compliance.api";
import type { EInvoiceStatus } from "../schemas/compliance.schema";

const COMPLIANCE_KEY = ["compliance-settings"] as const;
const EINVOICES_KEY = ["einvoices"] as const;

export function useComplianceSettings() {
  return useQuery({ queryKey: COMPLIANCE_KEY, queryFn: fetchComplianceSettings });
}

export function useUpdateComplianceSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Paramètres de conformité enregistrés." },
    mutationFn: updateComplianceSettings,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: COMPLIANCE_KEY }),
  });
}

export function useEInvoices(status: EInvoiceStatus) {
  return useQuery({ queryKey: [...EINVOICES_KEY, status], queryFn: () => fetchEInvoices(status) });
}

export function useRetransmitEInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Facture remise en file de transmission." },
    mutationFn: retransmitEInvoice,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: EINVOICES_KEY }),
  });
}
