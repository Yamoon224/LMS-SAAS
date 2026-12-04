import { z } from "zod";

import { catalogueCourseSchema } from "@/features/catalogue/schemas/course.schema";

/** Carte de la liste de souhaits : champs du catalogue (langues optionnelles ici) + date d'ajout. */
export const wishlistCourseSchema = catalogueCourseSchema.extend({
  languages: z.array(z.string()).optional(),
  addedAt: z.string().nullish(),
});
export type WishlistCourse = z.infer<typeof wishlistCourseSchema>;

/** GET /public/wishlist */
export const wishlistPageSchema = z.object({
  items: z.array(wishlistCourseSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
  totalPages: z.number(),
});
export type WishlistPage = z.infer<typeof wishlistPageSchema>;

/** GET /public/wishlist/ids */
export const wishlistIdsSchema = z.object({ courseIds: z.array(z.string()) });

/** POST /public/wishlist/:courseId (wishlisted=false et reason=ALREADY_ENROLLED si l'accès existe déjà) */
export const addResultSchema = z.object({
  courseId: z.string(),
  wishlisted: z.boolean(),
  reason: z.string().optional(),
});
export type AddResult = z.infer<typeof addResultSchema>;
