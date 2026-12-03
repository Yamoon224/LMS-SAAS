import { Inject, Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import { EXAM_REPOSITORY } from "../domain/exam.repository.port";
import type { ExamRepositoryPort } from "../domain/exam.repository.port";
import type { CreateQuestionData } from "../domain/quiz.repository.port";

import { optionsChanged, prepareQuestionData } from "./question-content";
import type { UpdateQuestionResult } from "./question-content";

/** ENT-34: création et modification des questions de l'examen final. */
@Injectable()
export class ManageExamQuestionsUseCase {
  constructor(@Inject(EXAM_REPOSITORY) private readonly examRepository: ExamRepositoryPort) {}

  async addQuestion(examId: string, data: CreateQuestionData): Promise<void> {
    await this.examRepository.addQuestion(examId, prepareQuestionData(data));
  }

  /** Même règle que le quiz : texte toujours modifiable, changement de réponses autorisé mais signalé. */
  async updateQuestion(
    examId: string,
    questionId: string,
    data: CreateQuestionData,
  ): Promise<UpdateQuestionResult> {
    const exam = await this.examRepository.findById(examId);
    const existing = exam?.questions.find((question) => question.id === questionId);
    if (!existing) {
      throw new NotFoundDomainError(`Question introuvable: ${questionId}`);
    }
    const prepared = prepareQuestionData(data);
    const attemptsCount = await this.examRepository.countAttemptsForQuestion(questionId);
    await this.examRepository.updateQuestion(questionId, prepared);
    return {
      questionId,
      attemptsCount,
      answersAffected: attemptsCount > 0 && optionsChanged(existing, prepared),
    };
  }

  /** La question doit appartenir à l'examen déjà vérifié dans le tenant: sinon 404. */
  async removeQuestion(examId: string, questionId: string): Promise<void> {
    const exam = await this.examRepository.findById(examId);
    if (!exam?.questions.some((question) => question.id === questionId)) {
      throw new NotFoundDomainError(`Question introuvable: ${questionId}`);
    }
    await this.examRepository.removeQuestion(questionId);
  }
}
