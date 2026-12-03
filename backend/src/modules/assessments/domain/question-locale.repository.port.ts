import type {
  QuestionLocaleContent,
  QuestionLocaleRecord,
  TranslatableQuestion,
} from "./question-locale";

export interface UpsertQuestionLocaleData extends QuestionLocaleContent {
  questionId: string;
  locale: string;
  origin: "MANUAL" | "AI";
}

export interface QuestionLocaleRepositoryPort {
  /** Questions des quiz de module et de l'examen final d'une formation, avec leurs réponses. */
  listTranslatableQuestions(courseId: string): Promise<TranslatableQuestion[]>;
  /** Écrit la traduction ; faux si la question n'appartient pas à cette formation (rien n'est écrit). */
  upsert(courseId: string, data: UpsertQuestionLocaleData): Promise<boolean>;
  findForQuestions(questionIds: readonly string[], locale: string): Promise<QuestionLocaleRecord[]>;
  /** Formation à laquelle appartient la tentative (quiz de module ou examen), ou null. */
  findCourseIdOfAttempt(attemptId: string): Promise<string | null>;
}

export const QUESTION_LOCALE_REPOSITORY = Symbol("QUESTION_LOCALE_REPOSITORY");
