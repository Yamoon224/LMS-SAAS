import { z } from "zod";

/** GET /business/courses/:courseId/reviews - avis d'une formation (auteur = prénom + initiale). */
export const reviewItemSchema = z.object({
  id: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  author: z.string(),
  createdAt: z.coerce.date(),
});
export type ReviewItem = z.infer<typeof reviewItemSchema>;

export const reviewsPageSchema = z.object({
  items: reviewItemSchema.array(),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
});
export type ReviewsPage = z.infer<typeof reviewsPageSchema>;
