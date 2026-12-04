import { AuditFacade } from "@modules/audit/audit.facade";
import { CoursesFacade } from "@modules/courses/courses.facade";
import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import { Inject, Injectable } from "@nestjs/common";
import { ForbiddenActionError, NotFoundDomainError } from "@shared/errors";

import { normalizeComment, publicAuthorName, roundAverage } from "../domain/course-review";
import type { CourseReviewRecord, CourseReviewWithAuthor, ReviewSummary } from "../domain/course-review";
import { REVIEW_REPOSITORY } from "../domain/review.repository.port";
import type { ReviewRepositoryPort } from "../domain/review.repository.port";

export const REVIEWS_PAGE_SIZE_DEFAULT = 10;
export const REVIEWS_PAGE_SIZE_MAX = 50;

export interface MyReview {
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  author: string;
  createdAt: Date;
}

export interface PublicReviewsPage {
  summary: ReviewSummary & { distribution: Record<"5" | "4" | "3" | "2" | "1", number> };
  items: PublicReviewItem[];
  page: number;
  pageSize: number;
  total: number;
}

const toMyReview = (r: CourseReviewRecord): MyReview => ({
  rating: r.rating,
  comment: r.comment,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});

const toItem = (r: CourseReviewWithAuthor): PublicReviewItem => ({
  id: r.id,
  rating: r.rating,
  comment: r.comment,
  author: publicAuthorName(r.authorFirstName, r.authorLastName),
  createdAt: r.createdAt,
});

function normalizePaging(rawPage?: number, rawPageSize?: number): { page: number; pageSize: number } {
  const page = Math.max(1, Math.floor(rawPage ?? 1) || 1);
  const pageSize = Math.min(
    REVIEWS_PAGE_SIZE_MAX,
    Math.max(1, Math.floor(rawPageSize ?? REVIEWS_PAGE_SIZE_DEFAULT) || REVIEWS_PAGE_SIZE_DEFAULT),
  );
  return { page, pageSize };
}

/** Avis d'un apprenant : réservé à un inscrit avec accès au contenu ; formation d'un autre tenant : 404. */
@Injectable()
export class UpsertMyReviewUseCase {
  constructor(
    @Inject(REVIEW_REPOSITORY) private readonly repository: ReviewRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
    private readonly enrollmentsFacade: EnrollmentsFacade,
  ) {}

  async execute(input: {
    tenantId: string;
    courseId: string;
    userId: string;
    rating: number;
    comment?: string | null;
  }): Promise<MyReview> {
    await this.coursesFacade.assertCourseInTenant(input.courseId, input.tenantId);
    if (!(await this.enrollmentsFacade.hasContentAccess(input.userId, input.courseId))) {
      throw new ForbiddenActionError("Seuls les apprenants inscrits à cette formation peuvent la noter.");
    }
    const saved = await this.repository.upsert({
      tenantId: input.tenantId,
      courseId: input.courseId,
      userId: input.userId,
      rating: input.rating,
      comment: normalizeComment(input.comment),
    });
    return toMyReview(saved);
  }
}

@Injectable()
export class GetMyReviewUseCase {
  constructor(
    @Inject(REVIEW_REPOSITORY) private readonly repository: ReviewRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
  ) {}

  async execute(tenantId: string, courseId: string, userId: string): Promise<MyReview> {
    await this.coursesFacade.assertCourseInTenant(courseId, tenantId);
    const review = await this.repository.findByCourseAndUser(courseId, userId);
    if (!review) {
      throw new NotFoundDomainError("Vous n'avez pas encore donné d'avis sur cette formation.");
    }
    return toMyReview(review);
  }
}

@Injectable()
export class DeleteMyReviewUseCase {
  constructor(
    @Inject(REVIEW_REPOSITORY) private readonly repository: ReviewRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
  ) {}

  async execute(tenantId: string, courseId: string, userId: string): Promise<void> {
    await this.coursesFacade.assertCourseInTenant(courseId, tenantId);
    if (!(await this.repository.deleteByCourseAndUser(courseId, userId))) {
      throw new NotFoundDomainError("Avis introuvable.");
    }
  }
}

/** Liste publique (formation PUBLIÉE du tenant, sinon 404) : auteur = prénom + initiale, jamais d'email. */
@Injectable()
export class ListPublicReviewsUseCase {
  constructor(
    @Inject(REVIEW_REPOSITORY) private readonly repository: ReviewRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
  ) {}

  async execute(tenantId: string, courseId: string, rawPage?: number, rawPageSize?: number): Promise<PublicReviewsPage> {
    await this.coursesFacade.findPublished(courseId, tenantId);
    const { page, pageSize } = normalizePaging(rawPage, rawPageSize);
    const [reviews, byRating] = await Promise.all([
      this.repository.listByCourse(tenantId, courseId, { skip: (page - 1) * pageSize, take: pageSize }),
      this.repository.countByRating(tenantId, courseId),
    ]);
    const distribution = { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 };
    let total = 0;
    let sum = 0;
    for (const [rating, count] of byRating) {
      if (rating >= 1 && rating <= 5) {
        distribution[String(rating) as keyof typeof distribution] = count;
        total += count;
        sum += rating * count;
      }
    }
    return {
      summary: { average: total > 0 ? roundAverage(sum / total) : 0, count: total, distribution },
      items: reviews.map(toItem),
      page,
      pageSize,
      total,
    };
  }
}

/** Modération back-office : le tenant ne voit et ne supprime que les avis de SES formations. */
@Injectable()
export class ModerateReviewsUseCase {
  constructor(
    @Inject(REVIEW_REPOSITORY) private readonly repository: ReviewRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
    private readonly auditFacade: AuditFacade,
  ) {}

  async list(tenantId: string, courseId: string, rawPage?: number, rawPageSize?: number) {
    await this.coursesFacade.assertCourseInTenant(courseId, tenantId);
    const { page, pageSize } = normalizePaging(rawPage, rawPageSize);
    const [reviews, byRating] = await Promise.all([
      this.repository.listByCourse(tenantId, courseId, { skip: (page - 1) * pageSize, take: pageSize }),
      this.repository.countByRating(tenantId, courseId),
    ]);
    let total = 0;
    for (const count of byRating.values()) {
      total += count;
    }
    return { items: reviews.map(toItem), page, pageSize, total };
  }

  /** Avis d'un autre tenant ou d'une autre formation : 404 (anti-IDOR). */
  async remove(input: { tenantId: string; courseId: string; reviewId: string; actorId: string }): Promise<void> {
    await this.coursesFacade.assertCourseInTenant(input.courseId, input.tenantId);
    const review = await this.repository.findById(input.reviewId);
    if (!review || review.tenantId !== input.tenantId || review.courseId !== input.courseId) {
      throw new NotFoundDomainError("Avis introuvable.");
    }
    await this.repository.deleteById(review.id);
    await this.auditFacade.record({
      tenantId: input.tenantId,
      actorId: input.actorId,
      action: "review.deleted",
      objectType: "CourseReview",
      objectId: review.id,
      before: { courseId: review.courseId, userId: review.userId, rating: review.rating, comment: review.comment },
    });
  }
}

@Injectable()
export class GetReviewSummariesUseCase {
  constructor(@Inject(REVIEW_REPOSITORY) private readonly repository: ReviewRepositoryPort) {}

  execute(courseIds: string[]): Promise<Map<string, ReviewSummary>> {
    return this.repository.summaries([...new Set(courseIds)]);
  }
}
