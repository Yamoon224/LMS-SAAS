import { CoursesFacade } from "@modules/courses/courses.facade";
import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import { Inject, Injectable } from "@nestjs/common";

import { WISHLIST_REPOSITORY } from "../domain/wishlist.repository.port";
import type { WishlistRepositoryPort } from "../domain/wishlist.repository.port";

/** Carte de formation de la liste de souhaits : liste blanche des champs publics (même forme que le catalogue). */
export interface WishlistCourseCard {
  id: string;
  title: string;
  subtitle: string | null;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  type: string;
  category: string | null;
  level: string | null;
  estimatedDurationMinutes: number | null;
  coverImageUrl: string | null;
  language: string;
  publishedAt: Date | null;
  addedAt: Date;
}

export interface WishlistPage {
  items: WishlistCourseCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AddToWishlistResult {
  courseId: string;
  /** Faux quand la formation n'est pas ajoutée car l'apprenant y a déjà accès. */
  wishlisted: boolean;
  reason?: "ALREADY_ENROLLED";
}

/** Ajoute une formation PUBLIÉE du tenant (404 sinon). Déjà inscrit avec accès : ignoré proprement (wishlisted=false). */
@Injectable()
export class AddToWishlistUseCase {
  constructor(
    @Inject(WISHLIST_REPOSITORY) private readonly repository: WishlistRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
    private readonly enrollmentsFacade: EnrollmentsFacade,
  ) {}

  async execute(userId: string, tenantId: string, courseId: string): Promise<AddToWishlistResult> {
    await this.coursesFacade.findPublished(courseId, tenantId);
    if (await this.enrollmentsFacade.hasContentAccess(userId, courseId)) {
      return { courseId, wishlisted: false, reason: "ALREADY_ENROLLED" };
    }
    await this.repository.add(userId, courseId, tenantId);
    return { courseId, wishlisted: true };
  }
}

@Injectable()
export class RemoveFromWishlistUseCase {
  constructor(@Inject(WISHLIST_REPOSITORY) private readonly repository: WishlistRepositoryPort) {}

  async execute(userId: string, tenantId: string, courseId: string): Promise<void> {
    await this.repository.remove(userId, courseId, tenantId);
  }
}

/** Ids des formations encore PUBLIÉES de la liste (dépubliées/archivées exclues). */
@Injectable()
export class ListWishlistIdsUseCase {
  constructor(
    @Inject(WISHLIST_REPOSITORY) private readonly repository: WishlistRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
  ) {}

  async execute(userId: string, tenantId: string): Promise<string[]> {
    const entries = await this.repository.listByUser(userId, tenantId);
    if (entries.length === 0) return [];
    const courses = await this.coursesFacade.findManyInTenant(
      entries.map((entry) => entry.courseId),
      tenantId,
    );
    const published = new Set(courses.filter((course) => course.isPurchasable()).map((course) => course.id));
    return entries.map((entry) => entry.courseId).filter((id) => published.has(id));
  }
}

@Injectable()
export class ListWishlistUseCase {
  constructor(
    @Inject(WISHLIST_REPOSITORY) private readonly repository: WishlistRepositoryPort,
    private readonly coursesFacade: CoursesFacade,
  ) {}

  async execute(userId: string, tenantId: string, page: number, pageSize: number): Promise<WishlistPage> {
    const entries = await this.repository.listByUser(userId, tenantId);
    const courses =
      entries.length === 0
        ? []
        : await this.coursesFacade.findManyInTenant(
            entries.map((entry) => entry.courseId),
            tenantId,
          );
    const byId = new Map(courses.filter((course) => course.isPurchasable()).map((course) => [course.id, course]));
    const cards: WishlistCourseCard[] = [];
    for (const entry of entries) {
      const course = byId.get(entry.courseId);
      if (!course) continue;
      cards.push({
        id: course.id,
        title: course.title,
        subtitle: course.subtitle,
        price: course.price,
        compareAtPrice: course.compareAtPrice,
        currency: course.currency,
        type: course.type,
        category: course.category,
        level: course.level,
        estimatedDurationMinutes: course.estimatedDurationMinutes,
        coverImageUrl: course.coverImageUrl,
        language: course.sourceLocale,
        publishedAt: course.publishedAt,
        addedAt: entry.createdAt,
      });
    }
    const totalPages = Math.max(1, Math.ceil(cards.length / pageSize));
    const start = (page - 1) * pageSize;
    return { items: cards.slice(start, start + pageSize), total: cards.length, page, pageSize, totalPages };
  }
}
