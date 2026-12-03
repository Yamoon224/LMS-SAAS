import type {
  AiReviewScope,
  AiReviewStatus,
  CourseContentDigest,
  GeneratedQuestion,
  ModuleDigest,
  ModuleToCreate,
  QuizMode,
} from "./generated-content";

/**
 * Persistance du contenu généré. Les tables modules, leçons, quiz, questions et examens appartiennent au contenu
 * pédagogique : ce port ne les écrit que pour une génération, de façon transactionnelle (tout ou rien).
 */
export interface AiContentRepositoryPort {
  /** Crée le module (ordre suivant), ses leçons et son quiz en une transaction. */
  createModule(
    courseId: string,
    data: ModuleToCreate,
  ): Promise<{ moduleId: string; lessons: number; questions: number }>;
  /** Lit titres et extraits texte des leçons, dans l'ordre. */
  readContentDigest(courseId: string): Promise<CourseContentDigest>;
  /** Titre et extraits texte des leçons d'un module, dans l'ordre. */
  readModuleDigest(moduleId: string): Promise<ModuleDigest>;
  /** Vrai si le quiz du module existe et a déjà des tentatives d'apprenants. */
  quizHasAttempts(moduleId: string): Promise<boolean>;
  /**
   * Ajoute des questions au quiz du module (créé au besoin) ou remplace ses questions, en une transaction.
   * Lève QuizHasAttemptsError si « replace » vise un quiz qui a des tentatives.
   */
  saveQuizQuestions(
    moduleId: string,
    questions: GeneratedQuestion[],
    mode: QuizMode,
  ): Promise<{ quizId: string; questions: number }>;
  /** Vrai si l'examen de la formation existe et a déjà des tentatives d'apprenants. */
  examHasAttempts(courseId: string): Promise<boolean>;
  /**
   * Crée l'examen au besoin puis ajoute des questions à l'existant ou les remplace, en une transaction.
   * Lève ExamHasAttemptsError si « replace » vise un examen qui a des tentatives.
   */
  saveExamQuestions(
    courseId: string,
    questions: GeneratedQuestion[],
    mode: QuizMode,
  ): Promise<{ examId: string; questions: number }>;
  /** Contenu généré par IA non encore relu (modules, leçons, quiz et examen de la formation). */
  readReviewStatus(courseId: string): Promise<AiReviewStatus>;
  /** Marque comme relu le périmètre demandé (tout si vide) ; renvoie le nombre d'éléments mis à jour. */
  markReviewed(courseId: string, scope: AiReviewScope): Promise<number>;
}

export const AI_CONTENT_REPOSITORY = Symbol("AI_CONTENT_REPOSITORY");
