import { CourseContentFacade } from "@modules/course-content/course-content.facade";
import { Inject, Injectable } from "@nestjs/common";

import { EnrollmentStatus } from "../domain/enrollment-status";
import type { Enrollment } from "../domain/enrollment.entity";
import { computeProgressPercent } from "../domain/learner-dashboard";
import { PROGRESS_REPOSITORY } from "../domain/progress.repository.port";
import type { ProgressActivity, ProgressRepositoryPort } from "../domain/progress.repository.port";

import { isLessonCompleted } from "./get-learner-course-content.use-case";

type LessonList = Awaited<ReturnType<CourseContentFacade["listLessons"]>>;

/** Progression d'une inscription, telle qu'exposée par `GET /public/enrollments/my`. */
export interface LearnerEnrollmentProgress {
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  /** Dernière leçon consultée (la plus récente par activité) : cible du bouton « Reprendre ». */
  lastLessonId: string | null;
  lastAccessedAt: Date | null;
}

/** Statuts pour lesquels le contenu n'a jamais été ouvert : aucune lecture du programme n'est nécessaire. */
const NEVER_STARTED = new Set<EnrollmentStatus>([
  EnrollmentStatus.PENDING_PAYMENT,
  EnrollmentStatus.PENDING_VALIDATION,
  EnrollmentStatus.REFUSED,
]);

/**
 * PUB-05 : progression de TOUTES les inscriptions d'un apprenant. Les progressions sont lues en une requête ;
 * le programme (leçons) est lu une seule fois par formation distincte, jamais par inscription.
 */
@Injectable()
export class GetLearnerEnrollmentsProgressUseCase {
  constructor(
    @Inject(PROGRESS_REPOSITORY) private readonly progressRepository: ProgressRepositoryPort,
    private readonly courseContentFacade: CourseContentFacade,
  ) {}

  async execute(enrollments: readonly Enrollment[]): Promise<Map<string, LearnerEnrollmentProgress>> {
    const relevant = enrollments.filter((enrollment) => !NEVER_STARTED.has(enrollment.status));
    const activity = await this.progressRepository.listActivityByEnrollments(relevant.map((enrollment) => enrollment.id));
    const byEnrollment = new Map<string, ProgressActivity[]>();
    for (const item of activity) {
      byEnrollment.set(item.enrollmentId, [...(byEnrollment.get(item.enrollmentId) ?? []), item]);
    }

    const lessonsByCourse = new Map<string, Promise<LessonList>>();
    const lessonsOf = (courseId: string) => {
      let lessons = lessonsByCourse.get(courseId);
      if (!lessons) {
        lessons = this.listLessons(courseId);
        lessonsByCourse.set(courseId, lessons);
      }
      return lessons;
    };

    const result = new Map<string, LearnerEnrollmentProgress>();
    for (const enrollment of enrollments) {
      const items = byEnrollment.get(enrollment.id) ?? [];
      if (NEVER_STARTED.has(enrollment.status)) {
        result.set(enrollment.id, { progressPercent: 0, completedLessons: 0, totalLessons: 0, lastLessonId: null, lastAccessedAt: null });
        continue;
      }
      const lessons = await lessonsOf(enrollment.courseId);
      const progressByLesson = new Map(items.map((item) => [item.progress.lessonId, item.progress]));
      const completedLessons = lessons.filter((lesson) => isLessonCompleted(lesson, progressByLesson.get(lesson.id))).length;
      // `items` est trié du plus récent au plus ancien ; seules les leçons encore au programme comptent.
      const lessonIds = new Set(lessons.map((lesson) => lesson.id));
      const last = items.find((item) => lessonIds.has(item.progress.lessonId) && item.progress.opened);
      result.set(enrollment.id, {
        progressPercent: computeProgressPercent(completedLessons, lessons.length),
        completedLessons,
        totalLessons: lessons.length,
        lastLessonId: last?.progress.lessonId ?? null,
        lastAccessedAt: last?.updatedAt ?? null,
      });
    }
    return result;
  }

  private async listLessons(courseId: string): Promise<LessonList> {
    const lessons: LessonList = [];
    for (const courseModule of await this.courseContentFacade.listModules(courseId)) {
      lessons.push(...(await this.courseContentFacade.listLessons(courseModule.id)));
    }
    return lessons;
  }
}
