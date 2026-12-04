import type { Progress } from "./progress.entity";

/** Une progression de leçon avec sa date de dernière activité (lecture groupée pour « Reprendre »). */
export interface ProgressActivity {
  enrollmentId: string;
  progress: Progress;
  updatedAt: Date;
}

/** Port (abstraction) que l'infrastructure (Prisma) doit implémenter. */
export interface ProgressRepositoryPort {
  findByEnrollmentAndLesson(enrollmentId: string, lessonId: string): Promise<Progress | null>;
  listByEnrollment(enrollmentId: string): Promise<Progress[]>;
  /** Progressions de plusieurs inscriptions en UNE requête (pas de N+1), de la plus récente à la plus ancienne. */
  listActivityByEnrollments(enrollmentIds: string[]): Promise<ProgressActivity[]>;
  /** Crée l'enregistrement de progression au premier accès à une leçon (upsert implicite côté use case). */
  create(enrollmentId: string, lessonId: string): Promise<Progress>;
  save(progress: Progress): Promise<void>;
  /** ENT-64: "réinitialiser une progression" - supprime tous les enregistrements de cette inscription. */
  deleteAllForEnrollment(enrollmentId: string): Promise<void>;
}

export const PROGRESS_REPOSITORY = Symbol("PROGRESS_REPOSITORY");
