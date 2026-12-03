import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import {
  fetchAiJobs,
  fetchTenantAiStatus,
  fetchAiReview,
  fetchAiStatus,
  markAiReviewed,
  requestCover,
  requestExam,
  requestOutline,
  requestQuiz,
} from "../api/ai-content.api";
import type { CoverRequest, ExamRequest, OutlineRequest, QuizRequest } from "../api/ai-content.api";
import { isFinalJob } from "../lib/ai-jobs";

export function aiStatusQueryKey(courseId: string) {
  return ["courses", courseId, "ai-content", "status"] as const;
}

/** Le solde de crédits change à chaque génération : on relit le statut (solde et tarifs) de toutes les formations. */
export function invalidateAiStatus(queryClient: QueryClient) {
  return queryClient.invalidateQueries({
    predicate: (query) => query.queryKey[2] === "ai-content" && query.queryKey[3] === "status",
  });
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
  const queryClient = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: (body: OutlineRequest) => requestOutline(courseId, body),
    onSuccess: () => void invalidateAiStatus(queryClient),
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
      void invalidateAiStatus(queryClient);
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
      void invalidateAiStatus(queryClient);
    },
  });
}

/** Statut de l'IA hors formation (formulaire de création) : couverture disponible, solde, tarifs. */
export function useTenantAiStatus() {
  return useQuery({
    queryKey: ["ai-content", "tenant-status"] as const,
    queryFn: fetchTenantAiStatus,
    staleTime: 60_000,
  });
}

export function aiReviewQueryKey(courseId: string) {
  return ["courses", courseId, "ai-content", "review"] as const;
}

/** Le contenu généré change la liste « à relire » : on la relit pour toutes les formations ouvertes. */
export function invalidateAiReview(queryClient: QueryClient) {
  return queryClient.invalidateQueries({
    predicate: (query) => query.queryKey[2] === "ai-content" && query.queryKey[3] === "review",
  });
}

/** Contenu généré par IA qui attend une relecture (badge « Brouillon IA » et blocage de la publication). */
export function useAiReview(courseId: string) {
  return useQuery({
    queryKey: aiReviewQueryKey(courseId),
    queryFn: () => fetchAiReview(courseId),
    enabled: Boolean(courseId),
    staleTime: 15_000,
  });
}

/** « Marquer comme relu » : tout, un module ou l'examen. */
export function useMarkAiReviewed(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Contenu marqué comme relu." },
    mutationFn: (scope: { moduleId?: string; exam?: boolean }) => markAiReviewed(courseId, scope),
    onSuccess: (status) => {
      queryClient.setQueryData(aiReviewQueryKey(courseId), status);
      void queryClient.invalidateQueries({ queryKey: ["modules"] });
    },
  });
}

/** Tâches récentes de la formation ; interroge toutes les 2 s tant qu'une tâche tourne (reprise après rechargement). */
export function useAiJobs(courseId: string) {
  return useQuery({
    queryKey: ["courses", courseId, "ai-content", "jobs"] as const,
    queryFn: () => fetchAiJobs(courseId),
    enabled: Boolean(courseId),
    refetchInterval: (query) => (query.state.data?.some((job) => !isFinalJob(job)) ? 2000 : false),
  });
}

/** Génération d'une image de couverture : l'erreur est affichée en ligne par le formulaire. */
export function useGenerateCover() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: (body: CoverRequest) => requestCover(body),
    onSuccess: () => void invalidateAiStatus(queryClient),
  });
}
