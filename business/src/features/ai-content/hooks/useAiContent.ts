import { useMutation, useQuery } from "@tanstack/react-query";

import { fetchAiStatus, requestOutline } from "../api/ai-content.api";
import type { OutlineRequest } from "../api/ai-content.api";

export function aiStatusQueryKey(courseId: string) {
  return ["courses", courseId, "ai-content", "status"] as const;
}

/** Le fournisseur IA est-il configuré ? (GET /ai-content/status) */
export function useAiStatus(courseId: string) {
  return useQuery({
    queryKey: aiStatusQueryKey(courseId),
    queryFn: () => fetchAiStatus(courseId),
    enabled: Boolean(courseId),
    staleTime: 60_000,
  });
}

/** Proposition de plan : l'erreur est affichée en ligne par le panneau (pas de toast en doublon). */
export function useAiOutline(courseId: string) {
  return useMutation({
    meta: { silent: true },
    mutationFn: (body: OutlineRequest) => requestOutline(courseId, body),
  });
}
