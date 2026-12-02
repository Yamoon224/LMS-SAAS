import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchAiStatus, requestExam, requestOutline, requestQuiz } from "../api/ai-content.api";
import type { ExamRequest, OutlineRequest, QuizRequest } from "../api/ai-content.api";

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

/** Génération de questions pour le quiz d'un module : l'erreur est affichée dans le dialogue (pas de toast en doublon). */
export function useGenerateQuiz(moduleId: string, quizQueryKey: readonly unknown[]) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: (body: QuizRequest) => requestQuiz(moduleId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: quizQueryKey });
    },
  });
}

/** Génération (remplacement) de l'examen final : même principe que pour le quiz. */
export function useGenerateExam(courseId: string, examQueryKey: readonly unknown[]) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: (body: ExamRequest) => requestExam(courseId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: examQueryKey });
    },
  });
}
