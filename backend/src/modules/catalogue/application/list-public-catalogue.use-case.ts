import { CoursesFacade } from "@modules/courses/courses.facade";
import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import { LanguagesFacade } from "@modules/languages/languages.facade";
import { ReviewsFacade } from "@modules/reviews/reviews.facade";
import { UsersFacade } from "@modules/users/users.facade";
import { Injectable } from "@nestjs/common";

import { buildFacets, filterCatalogue, paginate, sortCatalogue } from "../domain/catalogue-query";
import type { CatalogueFacets, CatalogueQuery, Page } from "../domain/catalogue-query";

import { toPublicCard } from "./public-course-card";
import type { PublicCourseCard } from "./public-course-card";

export type { PublicCourseCard, PublicCourseInstructor } from "./public-course-card";

export interface PublicCatalogueResult extends Page<PublicCourseCard> {
  facets: CatalogueFacets;
}

/** PUB-02 : catalogue public du tenant, filtré, trié et paginé. Formations PUBLIÉES uniquement. */
@Injectable()
export class ListPublicCatalogueUseCase {
  constructor(
    private readonly coursesFacade: CoursesFacade,
    private readonly languagesFacade: LanguagesFacade,
    private readonly enrollmentsFacade: EnrollmentsFacade,
    private readonly reviewsFacade: ReviewsFacade,
    private readonly usersFacade: UsersFacade,
  ) {}

  async execute(
    tenantId: string,
    query: CatalogueQuery,
    now: Date = new Date(),
    locale?: string,
  ): Promise<PublicCatalogueResult> {
    const courses = await this.coursesFacade.listPublished(tenantId);
    const publishedLocales = await this.coursesFacade.listPublishedLocalesByCourses(courses.map((course) => course.id));
    // Une traduction n'est lisible que si sa langue est toujours activée sur la plateforme (même règle que PUB-17).
    const enabled = new Set(await this.languagesFacade.filterEnabled([...new Set([...publishedLocales.values()].flat())]));

    // Agrégats groupés (une requête chacun, jamais par formation) : inscrits et notes de tout le catalogue.
    const courseIds = courses.map((course) => course.id);
    const [studentCounts, summaries] = await Promise.all([
      this.enrollmentsFacade.countStudentsByCourses(courseIds),
      this.reviewsFacade.getSummaries(courseIds),
    ]);

    const entries = courses.map((course) => ({
      studentCount: studentCounts.get(course.id) ?? 0,
      ratingAverage: summaries.get(course.id)?.average ?? null,
      ratingCount: summaries.get(course.id)?.count ?? 0,
      course,
      id: course.id,
      title: course.title,
      subtitle: course.subtitle,
      description: course.description,
      price: course.price,
      category: course.category,
      level: course.level,
      estimatedDurationMinutes: course.estimatedDurationMinutes,
      publishedAt: course.publishedAt,
      sourceLocale: course.sourceLocale,
      locales: (publishedLocales.get(course.id) ?? []).filter((locale) => enabled.has(locale)),
    }));

    const filtered = sortCatalogue(filterCatalogue(entries, query), query.sort);
    const page = paginate(filtered, query.page, query.pageSize);

    // Formateurs : une seule lecture pour les seules cartes de la page.
    const instructorIds = [...new Set(page.items.flatMap((entry) => entry.course.instructorIds))];
    const users = instructorIds.length > 0 ? await this.usersFacade.findManyByIds(instructorIds) : [];
    const nameById = new Map(users.filter((user) => user.tenantId === tenantId).map((user) => [user.id, user.fullName]));
    // Textes dans la langue demandée (fiches publiées), pour les seules cartes de la page ; repli sur la langue d'origine.
    const wanted = locale?.toLowerCase();
    const translated =
      wanted && page.items.some((entry) => entry.course.sourceLocale.toLowerCase() !== wanted)
        ? await this.coursesFacade.findPublishedCourseTexts(
            page.items.map((entry) => entry.course.id),
            wanted,
          )
        : new Map();
    const countsWithZero = new Map(courseIds.map((id) => [id, studentCounts.get(id) ?? 0]));

    return {
      ...page,
      items: page.items.map((entry) => {
        const card = toPublicCard(entry.course, { nameById, studentCounts: countsWithZero, locales: entry.locales, studentCount: entry.studentCount, ratingAverage: entry.ratingAverage, ratingCount: entry.ratingCount, now });
        const texts = translated.get(entry.course.id);
        return texts ? { ...card, title: texts.title || card.title, subtitle: texts.subtitle || card.subtitle } : card;
      }),
      facets: buildFacets(entries),
    };
  }
}
