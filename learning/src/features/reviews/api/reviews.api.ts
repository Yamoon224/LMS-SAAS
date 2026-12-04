import { myReviewSchema, reviewsPageSchema } from "../schemas/review.schema";
import type { MyReview, ReviewInput, ReviewsPage } from "../schemas/review.schema";

import { ApiError, apiClient } from "@/lib/api-client";

const enc = encodeURIComponent;
const base = (courseId: string) => `/public/courses/${enc(courseId)}/reviews`;

export const REVIEWS_PAGE_SIZE = 10;

/** Avis publics d'une formation publiée : résumé + page (lecture sans connexion). */
export async function fetchReviews(courseId: string, page: number): Promise<ReviewsPage> {
  const data = await apiClient.get<unknown>(`${base(courseId)}?page=${page}&pageSize=${REVIEWS_PAGE_SIZE}`);
  return reviewsPageSchema.parse(data);
}

/** Mon avis ; `null` si je n'en ai pas encore (404). */
export async function fetchMyReview(courseId: string): Promise<MyReview | null> {
  try {
    return myReviewSchema.parse(await apiClient.get<unknown>(`${base(courseId)}/me`));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function saveMyReview(courseId: string, input: ReviewInput): Promise<MyReview> {
  const comment = input.comment?.trim();
  const body = { rating: input.rating, ...(comment ? { comment } : {}) };
  return myReviewSchema.parse(await apiClient.put<unknown, typeof body>(`${base(courseId)}/me`, body));
}

export async function deleteMyReview(courseId: string): Promise<void> {
  await apiClient.delete(`${base(courseId)}/me`);
}
