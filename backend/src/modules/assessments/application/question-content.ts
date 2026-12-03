import { sanitizeHtml } from "@shared/security/html-sanitizer";

import { assertValidQuestionDraft } from "../domain/question-draft";
import type { Question } from "../domain/question.entity";
import type { CreateQuestionData } from "../domain/quiz.repository.port";

/**
 * Valide une question puis assainit tout son contenu riche (énoncé, explication, libellés des réponses) avec le
 * même assainisseur à liste blanche (BE-09). Un texte brut déjà stocké reste valide : le caractère `<` est
 * simplement échappé en entité HTML.
 */
export function prepareQuestionData(data: CreateQuestionData): CreateQuestionData {
  assertValidQuestionDraft(data.options);
  const explanation = data.explanation?.trim() ? sanitizeHtml(data.explanation) : undefined;
  return {
    ...data,
    statementHtml: sanitizeHtml(data.statementHtml),
    explanation,
    options: data.options.map((option) => ({ ...option, label: sanitizeHtml(option.label) })),
  };
}

/** Vrai si les réponses (nombre, libellés ou bonnes réponses) diffèrent de celles déjà enregistrées. */
export function optionsChanged(existing: Question, next: CreateQuestionData): boolean {
  const current = existing.options;
  if (current.length !== next.options.length) return true;
  return current.some((option, index) => {
    const candidate = next.options[index];
    return option.label !== candidate?.label || option.isCorrect !== candidate?.isCorrect;
  });
}

/**
 * Règle d'édition d'une question déjà utilisée : le texte (énoncé, explication, points) est toujours modifiable
 * (les notes déjà calculées sont figées dans les tentatives). Les réponses et bonnes réponses restent modifiables
 * mais l'appelant en est averti (`answersAffected`) car les corrections affichées aux apprenants changent.
 */
export interface UpdateQuestionResult {
  questionId: string;
  attemptsCount: number;
  answersAffected: boolean;
}
