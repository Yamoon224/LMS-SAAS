import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchAiRevenue, fetchAiSettings, updateAiSettings } from "../api/ai-settings.api";

const AI_SETTINGS_KEY = ["ai-content-settings"] as const;

export function useAiSettings() {
  return useQuery({ queryKey: AI_SETTINGS_KEY, queryFn: fetchAiSettings });
}

export function useAiRevenue() {
  return useQuery({ queryKey: [...AI_SETTINGS_KEY, "revenue"], queryFn: fetchAiRevenue });
}

export function useUpdateAiSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Paramètres de génération IA enregistrés." },
    mutationFn: updateAiSettings,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: AI_SETTINGS_KEY }),
  });
}
