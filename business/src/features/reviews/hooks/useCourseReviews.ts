import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deleteCourseReview, fetchCourseReviews } from "../api/reviews.api";

export function courseReviewsQueryKey(courseId: string) {
  return ["course-reviews", courseId] as const;
}

export function useCourseReviews(courseId: string) {
  return useQuery({
    queryKey: courseReviewsQueryKey(courseId),
    queryFn: () => fetchCourseReviews(courseId),
    enabled: Boolean(courseId),
  });
}

export function useDeleteCourseReview(courseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { successMessage: "Avis supprimé." },
    mutationFn: (reviewId: string) => deleteCourseReview(courseId, reviewId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: courseReviewsQueryKey(courseId) }),
  });
}
