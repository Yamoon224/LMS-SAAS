"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deleteMyReview, fetchMyReview, fetchReviews, saveMyReview } from "../api/reviews.api";
import type { ReviewInput } from "../schemas/review.schema";

export const reviewsKey = (courseId: string) => ["reviews", courseId] as const;
export const myReviewKey = (courseId: string) => ["my-review", courseId] as const;

/** Résumé + pages d'avis (« Voir plus » = page suivante). */
export function useCourseReviews(courseId: string) {
  return useInfiniteQuery({
    queryKey: reviewsKey(courseId),
    queryFn: ({ pageParam }) => fetchReviews(courseId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    enabled: courseId !== "",
  });
}

/** Mon avis (`null` si aucun) ; réservé à un apprenant connecté (`enabled`). */
export function useMyReview(courseId: string, enabled: boolean) {
  return useQuery({
    queryKey: myReviewKey(courseId),
    queryFn: () => fetchMyReview(courseId),
    enabled: enabled && courseId !== "",
    retry: false,
  });
}

/** Créer / modifier / supprimer mon avis, puis rafraîchir la liste et le résumé. */
export function useReviewActions(courseId: string) {
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: reviewsKey(courseId) });
    void queryClient.invalidateQueries({ queryKey: myReviewKey(courseId) });
  };
  const save = useMutation({
    mutationFn: (input: ReviewInput) => saveMyReview(courseId, input),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: () => deleteMyReview(courseId),
    onSuccess: refresh,
  });
  return { save, remove };
}
