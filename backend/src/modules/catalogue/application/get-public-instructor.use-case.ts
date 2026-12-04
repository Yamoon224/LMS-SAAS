import { CoursesFacade } from "@modules/courses/courses.facade";
import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import { LanguagesFacade } from "@modules/languages/languages.facade";
import { ReviewsFacade } from "@modules/reviews/reviews.facade";
import { UsersFacade } from "@modules/users/users.facade";
import { Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import { toPublicCard } from "./public-course-card";
import type { PublicCourseCard } from "./public-course-card";

export interface PublicInstructorProfile {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  courseCount: number;
  /** Somme des inscrits (accès actif ou terminé) de ses formations publiées. */
  studentCount: number;
  /** Moyenne pondérée par le nombre d'avis (1 décimale) ; null sans avis. */
  ratingAverage: number | null;
  ratingCount: number;
  courses: PublicCourseCard[];
}

/**
 * Page publique d'un formateur : liste blanche stricte (jamais d'e-mail ni de téléphone). 404 uniforme si
 * l'utilisateur est inconnu, d'un autre tenant ou n'enseigne aucune formation PUBLIÉE (anti-énumération).
 */
@Injectable()
export class GetPublicInstructorUseCase {
  constructor(
    private readonly coursesFacade: CoursesFacade,
    private readonly languagesFacade: LanguagesFacade,
    private readonly enrollmentsFacade: EnrollmentsFacade,
    private readonly reviewsFacade: ReviewsFacade,
    private readonly usersFacade: UsersFacade,
  ) {}

  async execute(instructorId: string, tenantId: string, now: Date = new Date()): Promise<PublicInstructorProfile> {
    const published = await this.coursesFacade.listPublished(tenantId);
    const taught = published.filter((course) => course.instructorIds.includes(instructorId));
    if (taught.length === 0) throw new NotFoundDomainError("Formateur introuvable");

    const publishedIds = published.map((course) => course.id);
    const taughtIds = taught.map((course) => course.id);
    const teacherIds = [...new Set(taught.flatMap((course) => course.instructorIds))];
    const [studentCounts, summaries, publishedLocales, users] = await Promise.all([
      this.enrollmentsFacade.countStudentsByCourses(publishedIds),
      this.reviewsFacade.getSummaries(taughtIds),
      this.coursesFacade.listPublishedLocalesByCourses(taughtIds),
      this.usersFacade.findManyByIds(teacherIds),
    ]);
    const sameTenant = users.filter((user) => user.tenantId === tenantId);
    const instructor = sameTenant.find((user) => user.id === instructorId);
    if (!instructor) throw new NotFoundDomainError("Formateur introuvable");

    const enabled = new Set(await this.languagesFacade.filterEnabled([...new Set([...publishedLocales.values()].flat())]));
    const nameById = new Map(sameTenant.map((user) => [user.id, user.fullName]));
    const counts = new Map(publishedIds.map((id) => [id, studentCounts.get(id) ?? 0]));

    let ratingCount = 0;
    let ratingSum = 0;
    for (const id of taughtIds) {
      const summary = summaries.get(id);
      if (!summary) continue;
      ratingCount += summary.count;
      ratingSum += summary.average * summary.count;
    }

    return {
      id: instructor.id,
      name: instructor.fullName,
      bio: instructor.bio,
      avatarUrl: instructor.avatarUrl,
      courseCount: taught.length,
      studentCount: taughtIds.reduce((total, id) => total + (counts.get(id) ?? 0), 0),
      ratingAverage: ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : null,
      ratingCount,
      courses: taught.map((course) =>
        toPublicCard(course, {
          nameById,
          studentCounts: counts,
          locales: (publishedLocales.get(course.id) ?? []).filter((locale) => enabled.has(locale)),
          studentCount: counts.get(course.id) ?? 0,
          ratingAverage: summaries.get(course.id)?.average ?? null,
          ratingCount: summaries.get(course.id)?.count ?? 0,
          now,
        }),
      ),
    };
  }
}
