import { CourseContentFacade } from "@modules/course-content/course-content.facade";
import { CoursesFacade } from "@modules/courses/courses.facade";
import { EnrollmentsFacade } from "@modules/enrollments/enrollments.facade";
import { LanguagesFacade } from "@modules/languages/languages.facade";
import { LiveSessionsFacade } from "@modules/live-sessions/live-sessions.facade";
import { ReviewsFacade } from "@modules/reviews/reviews.facade";
import { UsersFacade } from "@modules/users/users.facade";
import { Injectable } from "@nestjs/common";

const UPCOMING_SESSIONS_LIMIT = 5;

export interface PublicSyllabusLesson {
  title: string;
  resourceType: string;
}

export interface PublicSyllabusModule {
  title: string;
  lessons: PublicSyllabusLesson[];
}

export interface PublicUpcomingSession {
  title: string;
  startAt: Date;
  durationMinutes: number;
}

/**
 * PUB-03 : fiche publique d'une formation PUBLIÉE du tenant. Liste blanche stricte : le programme ne contient
 * que des titres (jamais `contentHtml`, ni URL de média, ni identifiant de leçon), les sessions live ni lien de
 * connexion ni replay, les formateurs que leur identifiant, nom d'affichage, bio et photo (jamais l'e-mail ni le téléphone).
 * Objectifs pédagogiques et prérequis : textes saisis par l'entreprise, exposés tels quels.
 */
@Injectable()
export class GetPublicCourseUseCase {
  constructor(
    private readonly coursesFacade: CoursesFacade,
    private readonly courseContentFacade: CourseContentFacade,
    private readonly liveSessionsFacade: LiveSessionsFacade,
    private readonly usersFacade: UsersFacade,
    private readonly languagesFacade: LanguagesFacade,
    private readonly enrollmentsFacade: EnrollmentsFacade,
    private readonly reviewsFacade: ReviewsFacade,
  ) {}

  async execute(courseId: string, tenantId: string, now: Date = new Date(), locale?: string) {
    // 404 uniforme : brouillon, masquée, archivée, inconnue ou d'un autre tenant.
    const course = await this.coursesFacade.findPublished(courseId, tenantId);

    const [publishedLocales, modules, sessions, instructors, studentCounts, summaries] = await Promise.all([
      this.coursesFacade.listPublishedCourseLocales(course.id),
      this.courseContentFacade.listModules(course.id),
      this.liveSessionsFacade.listUpcomingForCourses([course.id], now, UPCOMING_SESSIONS_LIMIT),
      this.usersFacade.findManyByIds([...course.instructorIds]),
      this.enrollmentsFacade.countStudentsByCourses([course.id]),
      this.reviewsFacade.getSummaries([course.id]),
    ]);
    const readableLocales = await this.languagesFacade.filterEnabled(publishedLocales);

    const syllabus: PublicSyllabusModule[] = [];
    for (const module of [...modules].sort((a, b) => a.order - b.order)) {
      const lessons = await this.courseContentFacade.listLessons(module.id);
      syllabus.push({
        title: module.title,
        lessons: [...lessons]
          .sort((a, b) => a.order - b.order)
          .map((lesson) => ({ title: lesson.title, resourceType: lesson.resourceType })),
      });
    }

    // Textes dans la langue demandée (fiche publiée et langue activée) ; repli sur la langue d'origine.
    const wanted = locale?.toLowerCase();
    const texts =
      wanted && wanted !== course.sourceLocale.toLowerCase() && readableLocales.includes(wanted)
        ? (await this.coursesFacade.findPublishedCourseTexts([course.id], wanted)).get(course.id)
        : undefined;

    const languages = [...new Set([course.sourceLocale, ...readableLocales].map((code) => code.toLowerCase()))];

    return {
      id: course.id,
      title: texts?.title || course.title,
      subtitle: texts?.subtitle || course.subtitle,
      description: texts?.description || course.description,
      price: course.price,
      compareAtPrice: course.compareAtPrice,
      currency: course.currency,
      type: course.type,
      category: course.category,
      level: course.level,
      estimatedDurationMinutes: course.estimatedDurationMinutes,
      accessDurationDays: course.accessDurationDays,
      progressionMode: course.progressionMode,
      coverImageUrl: course.coverImageUrl,
      learningObjectives: [...(course.learningObjectives ?? [])],
      requirements: [...(course.requirements ?? [])],
      publishedAt: course.publishedAt,
      language: course.sourceLocale,
      languages,
      /** PUB-03 : « modèle de certificat » côté visiteur = la formation délivre-t-elle un certificat. */
      certifying: course.type === "CERTIFYING",
      instructors: instructors
        .filter((user) => user.tenantId === tenantId)
        .map((user) => ({ id: user.id, name: user.fullName, bio: user.bio, avatarUrl: user.avatarUrl })),
      studentCount: studentCounts.get(course.id) ?? 0,
      ratingAverage: summaries.get(course.id)?.average ?? null,
      ratingCount: summaries.get(course.id)?.count ?? 0,
      syllabus,
      modulesCount: syllabus.length,
      lessonsCount: syllabus.reduce((total, module) => total + module.lessons.length, 0),
      upcomingSessions: sessions.map(
        (session): PublicUpcomingSession => ({
          title: session.title,
          startAt: session.startAt,
          durationMinutes: session.durationMinutes,
        }),
      ),
    };
  }
}
