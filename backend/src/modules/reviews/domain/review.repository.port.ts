import type { CourseReviewRecord, CourseReviewWithAuthor, ReviewSummary } from "./course-review";

export interface ReviewPage {
  skip: number;
  take: number;
}

export interface ReviewRepositoryPort {
  /** Une seule note par apprenant et par formation : crée ou met à jour. */
  upsert(data: {
    tenantId: string;
    courseId: string;
    userId: string;
    rating: number;
    comment: string | null;
  }): Promise<CourseReviewRecord>;
  findByCourseAndUser(courseId: string, userId: string): Promise<CourseReviewRecord | null>;
  /** Vrai si un avis a été supprimé. */
  deleteByCourseAndUser(courseId: string, userId: string): Promise<boolean>;
  findById(id: string): Promise<CourseReviewRecord | null>;
  deleteById(id: string): Promise<void>;
  listByCourse(tenantId: string, courseId: string, page: ReviewPage): Promise<CourseReviewWithAuthor[]>;
  /** Nombre d'avis par note (1..5), les notes absentes n'apparaissent pas. */
  countByRating(tenantId: string, courseId: string): Promise<Map<number, number>>;
  summaries(courseIds: string[]): Promise<Map<string, ReviewSummary>>;
}

export const REVIEW_REPOSITORY = Symbol("REVIEW_REPOSITORY");
