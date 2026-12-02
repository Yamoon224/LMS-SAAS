import { CourseContentFacade } from "@modules/course-content/course-content.facade";
import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable } from "@nestjs/common";

import {
  CourseNotDraftError,
  ModuleWithoutLessonError,
  QuizHasAttemptsError,
} from "../domain/ai-content.errors";
import { AI_CONTENT_REPOSITORY } from "../domain/ai-content.repository.port";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { buildQuizPrompt, buildSystemPrompt } from "../domain/content-prompts";
import { parseQuestions } from "../domain/content-validation";
import type { QuizMode } from "../domain/generated-content";

import { generateJson } from "./generate-json";

export interface GenerateQuizInput {
  moduleId: string;
  tenantId: string;
  language?: string;
  questionsCount?: number;
  mode?: QuizMode;
}

/** Génère les questions du quiz d'un module à partir de ses leçons, puis les ajoute ou remplace celles du quiz. */
@Injectable()
export class GenerateQuizUseCase {
  constructor(
    private readonly content: CourseContentFacade,
    private readonly courses: CoursesFacade,
    @Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort,
    @Inject(AI_CONTENT_REPOSITORY) private readonly repository: AiContentRepositoryPort,
  ) {}

  async execute(input: GenerateQuizInput): Promise<{ quizId: string; questions: number }> {
    const courseId = await this.content.assertModuleInTenant(input.moduleId, input.tenantId);
    const course = await this.courses.findByIdInTenant(courseId, input.tenantId);
    if (String(course.status) !== "DRAFT") throw new CourseNotDraftError();

    const mode = input.mode ?? "append";
    const questionsCount = input.questionsCount ?? 5;
    const digest = await this.repository.readModuleDigest(input.moduleId);
    const lessons = digest.lessons.filter((lesson) => lesson.text.length > 0);
    if (lessons.length === 0) throw new ModuleWithoutLessonError();
    // Refus avant l'appel au fournisseur : inutile de payer une génération qui ne pourra pas être enregistrée.
    if (mode === "replace" && (await this.repository.quizHasAttempts(input.moduleId))) {
      throw new QuizHasAttemptsError();
    }

    const json = await generateJson(this.generator, {
      system: buildSystemPrompt(input.language ?? course.sourceLocale),
      user: buildQuizPrompt(course.title, { title: digest.title, lessons }, questionsCount),
      maxTokens: 6000,
    });
    const rawQuestions = Array.isArray(json)
      ? json
      : (json as { questions?: unknown } | null)?.questions;
    const questions = parseQuestions(rawQuestions, {
      min: Math.min(3, questionsCount),
      max: questionsCount,
    });

    return this.repository.saveQuizQuestions(input.moduleId, questions, mode);
  }
}
