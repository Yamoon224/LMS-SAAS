import { z } from "zod";

export const MAX_COMMENT_LENGTH = 2000;

/** GET /public/courses/:courseId/reviews */
export const reviewItemSchema = z.object({
  id: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  author: z.string(),
  createdAt: z.string(),
});
export type ReviewItem = z.infer<typeof reviewItemSchema>;

export const reviewSummarySchema = z.object({
  average: z.number(),
  count: z.number().int(),
  distribution: z.object({
    "5": z.number().int(),
    "4": z.number().int(),
    "3": z.number().int(),
    "2": z.number().int(),
    "1": z.number().int(),
  }),
});
export type ReviewSummary = z.infer<typeof reviewSummarySchema>;

export const reviewsPageSchema = z.object({
  summary: reviewSummarySchema,
  items: reviewItemSchema.array(),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
});
export type ReviewsPage = z.infer<typeof reviewsPageSchema>;

/** GET/PUT /public/courses/:courseId/reviews/me */
export const myReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MyReview = z.infer<typeof myReviewSchema>;

export interface ReviewInput {
  rating: number;
  comment?: string;
}
