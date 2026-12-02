import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable } from "@nestjs/common";

import { CourseWithoutModuleError, ExamHasAttemptsError } from "../domain/ai-content.errors";
import { AI_CONTENT_REPOSITORY } from "../domain/ai-content.repository.port";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { buildExamPrompt, buildSystemPrompt } from "../domain/content-prompts";
import { parseQuestions } from "../domain/content-validation";

import { generateJson } from "./generate-json";

export interface GenerateExamInput {
  courseId: string;
  tenantId: string;
  language?: string;
  questionsCount?: number;
  mode?: "append" | "replace";
}

/** Génère les questions de l'examen final à partir du contenu existant, puis crée ou remplace l'examen. */
@Injectable()
export class GenerateExamUseCase {
  constructor(
    private readonly courses: CoursesFacade,
    @Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort,
    @Inject(AI_CONTENT_REPOSITORY) private readonly repository: AiContentRepositoryPort,
  ) {}

  async execute(input: GenerateExamInput): Promise<{ examId: string; questions: number }> {
    const course = await this.courses.findByIdInTenant(input.courseId, input.tenantId);

    const digest = await this.repository.readContentDigest(input.courseId);
    if (digest.modules.length === 0) throw new CourseWithoutModuleError();
    const mode = input.mode ?? "append";
    // Refus avant l'appel au fournisseur : inutile de payer une génération qui ne pourra pas être enregistrée.
    if (mode === "replace" && (await this.repository.examHasAttempts(input.courseId))) {
      throw new ExamHasAttemptsError();
    }

    const questionsCount = input.questionsCount ?? 9;
    const json = await generateJson(this.generator, {
      system: buildSystemPrompt(input.language ?? course.sourceLocale),
      user: buildExamPrompt(course.title, digest, questionsCount),
      maxTokens: 8000,
    });
    const rawQuestions = Array.isArray(json)
      ? json
      : (json as { questions?: unknown } | null)?.questions;
    const questions = parseQuestions(rawQuestions, {
      min: Math.min(4, questionsCount),
      max: questionsCount,
    });

    return this.repository.saveExamQuestions(input.courseId, questions, mode);
  }
}
