import { Inject, Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import { QUIZ_REPOSITORY } from "../domain/quiz.repository.port";
import type { CreateQuestionData } from "../domain/quiz.repository.port";
import type { QuizRepositoryPort } from "../domain/quiz.repository.port";

import { optionsChanged, prepareQuestionData } from "./question-content";
import type { UpdateQuestionResult } from "./question-content";

/** ENT-27: création et modification des questions - au moins une bonne réponse, contenu riche nettoyé (BE-09). */
@Injectable()
export class ManageQuizQuestionsUseCase {
  constructor(@Inject(QUIZ_REPOSITORY) private readonly quizRepository: QuizRepositoryPort) {}

  async addQuestion(quizId: string, data: CreateQuestionData): Promise<void> {
    await this.quizRepository.addQuestion(quizId, prepareQuestionData(data));
  }

  /**
   * Modifie une question (remplacement complet). Le texte reste toujours modifiable ; changer les réponses d'une
   * question déjà tirée dans des tentatives est autorisé mais signalé (`answersAffected`).
   */
  async updateQuestion(
    quizId: string,
    questionId: string,
    data: CreateQuestionData,
  ): Promise<UpdateQuestionResult> {
    const quiz = await this.quizRepository.findById(quizId);
    const existing = quiz?.questions.find((question) => question.id === questionId);
    if (!existing) {
      throw new NotFoundDomainError(`Question introuvable: ${questionId}`);
    }
    const prepared = prepareQuestionData(data);
    const attemptsCount = await this.quizRepository.countAttemptsForQuestion(questionId);
    await this.quizRepository.updateQuestion(questionId, prepared);
    return {
      questionId,
      attemptsCount,
      answersAffected: attemptsCount > 0 && optionsChanged(existing, prepared),
    };
  }

  /** La question doit appartenir au quiz déjà vérifié dans le tenant: sinon 404 (jamais de suppression croisée). */
  async removeQuestion(quizId: string, questionId: string): Promise<void> {
    const quiz = await this.quizRepository.findById(quizId);
    if (!quiz?.questions.some((question) => question.id === questionId)) {
      throw new NotFoundDomainError(`Question introuvable: ${questionId}`);
    }
    await this.quizRepository.removeQuestion(questionId);
  }
}
