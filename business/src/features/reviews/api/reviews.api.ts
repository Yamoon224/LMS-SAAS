import { reviewsPageSchema } from "../schemas/review.schema";
import type { ReviewItem } from "../schemas/review.schema";

import { apiClient } from "@/lib/api-client";

const PAGE_SIZE = 50;
/** Garde-fou : au plus 20 pages de 50 avis chargées dans le tableau. */
const MAX_PAGES = 20;

/** Tous les avis d'une formation (le tableau filtre et trie côté client), page par page. */
export async function fetchCourseReviews(courseId: string): Promise<ReviewItem[]> {
  const items: ReviewItem[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const data = await apiClient.get<unknown>(
      `/business/courses/${encodeURIComponent(courseId)}/reviews?page=${page}&pageSize=${PAGE_SIZE}`,
    );
    const parsed = reviewsPageSchema.parse(data);
    items.push(...parsed.items);
    if (items.length >= parsed.total || parsed.items.length === 0) break;
  }
  return items;
}

/** DELETE /business/courses/:courseId/reviews/:reviewId - modération, tracée dans le journal d'audit. */
export async function deleteCourseReview(courseId: string, reviewId: string): Promise<void> {
  await apiClient.delete(
    `/business/courses/${encodeURIComponent(courseId)}/reviews/${encodeURIComponent(reviewId)}`,
  );
}
