import { CoursesFacade } from "@modules/courses/courses.facade";
import { LanguagesFacade } from "@modules/languages/languages.facade";
import { Inject, Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";
import { sanitizeHtml } from "@shared/security/html-sanitizer";

import type { AttemptResultView } from "../domain/attempt-result";
import {
  localizeExplanation,
  localizeQuestionView,
  pickOptionLabels,
} from "../domain/question-locale";
import type {
  QuestionLocaleContent,
  TranslatableOption,
  TranslatableQuestion,
} from "../domain/question-locale";
import { QUESTION_LOCALE_REPOSITORY } from "../domain/question-locale.repository.port";
import type { QuestionLocaleRepositoryPort } from "../domain/question-locale.repository.port";

import type { LearnerAttemptView } from "./get-learner-attempt.use-case";

/** Questions d'une formation à traduire (usage interne : module de traduction IA, par sa façade). */
@Injectable()
export class ListQuestionsForTranslationUseCase {
  constructor(
    @Inject(QUESTION_LOCALE_REPOSITORY) private readonly repository: QuestionLocaleRepositoryPort,
  ) {}

  execute(courseId: string): Promise<TranslatableQuestion[]> {
    return this.repository.listTranslatableQuestions(courseId);
  }
}

export interface UpsertQuestionLocaleInput {
  courseId: string;
  questionId: string;
  locale: string;
  origin: "MANUAL" | "AI";
  statementHtml: string | null;
  explanation: string | null;
  optionLabels: Record<string, string> | null;
  /** Réponses de la question, pour ne retenir que des identifiants d'options connus. */
  options: readonly TranslatableOption[];
}

/**
 * Enregistre la traduction d'une question. Le HTML venu du fournisseur d'IA est assaini comme celui de l'auteur
 * (même liste blanche) : il sera rendu tel quel côté apprenant.
 */
@Injectable()
export class UpsertQuestionLocaleUseCase {
  constructor(
    @Inject(QUESTION_LOCALE_REPOSITORY) private readonly repository: QuestionLocaleRepositoryPort,
  ) {}

  async execute(input: UpsertQuestionLocaleInput): Promise<void> {
    const labels = pickOptionLabels(input.options, input.optionLabels);
    const written = await this.repository.upsert(input.courseId, {
      questionId: input.questionId,
      locale: input.locale,
      origin: input.origin,
      statementHtml: input.statementHtml?.trim() ? sanitizeHtml(input.statementHtml) : null,
      explanation: input.explanation?.trim() ? sanitizeHtml(input.explanation) : null,
      optionLabels: labels
        ? Object.fromEntries(Object.entries(labels).map(([id, label]) => [id, sanitizeHtml(label)]))
        : null,
    });
    if (!written) throw new NotFoundDomainError(`Question introuvable: ${input.questionId}`);
  }
}

/**
 * Applique la langue demandée à une tentative lue par l'apprenant. Comme pour les leçons, une demande non
 * satisfaisable (langue d'origine, non publiée, désactivée, question non traduite) retombe silencieusement sur le
 * texte d'origine : changer de langue ne doit jamais empêcher de passer une évaluation.
 */
@Injectable()
export class LocalizeLearnerAttemptUseCase {
  constructor(
    @Inject(QUESTION_LOCALE_REPOSITORY) private readonly repository: QuestionLocaleRepositoryPort,
    private readonly courses: CoursesFacade,
    private readonly languages: LanguagesFacade,
  ) {}

  async state(
    view: LearnerAttemptView,
    requested: string | undefined,
  ): Promise<LearnerAttemptView> {
    const byQuestion = await this.translations(
      view.id,
      requested,
      view.questions.map((question) => question.id),
    );
    if (!byQuestion) return view;
    return {
      ...view,
      questions: view.questions.map((question) =>
        localizeQuestionView(question, byQuestion.get(question.id)),
      ),
    };
  }

  async result(view: AttemptResultView, requested: string | undefined): Promise<AttemptResultView> {
    if (!view.review?.length) return view;
    const byQuestion = await this.translations(
      view.attemptId,
      requested,
      view.review.map((review) => review.questionId),
    );
    if (!byQuestion) return view;
    return {
      ...view,
      review: view.review.map((review) => {
        if (review.explanation === undefined) return review;
        return {
          ...review,
          explanation: localizeExplanation(review.explanation, byQuestion.get(review.questionId)),
        };
      }),
    };
  }

  /** Traductions par question, ou null pour rester dans la langue d'origine. */
  private async translations(
    attemptId: string,
    requested: string | undefined,
    questionIds: readonly string[],
  ): Promise<Map<string, QuestionLocaleContent> | null> {
    const locale = requested?.trim();
    if (!locale || questionIds.length === 0) return null;
    const courseId = await this.repository.findCourseIdOfAttempt(attemptId);
    if (!courseId) return null;
    const course = await this.courses.findById(courseId);
    if (locale === course.sourceLocale) return null;
    const readable = await this.languages.filterEnabled(
      await this.courses.listPublishedCourseLocales(courseId),
    );
    if (!readable.includes(locale)) return null;
    const records = await this.repository.findForQuestions(questionIds, locale);
    return new Map(records.map((record) => [record.questionId, record]));
  }
}
