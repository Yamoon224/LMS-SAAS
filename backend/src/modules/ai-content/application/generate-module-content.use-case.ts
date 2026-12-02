import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable } from "@nestjs/common";

import { CourseNotDraftError } from "../domain/ai-content.errors";
import { AI_CONTENT_REPOSITORY } from "../domain/ai-content.repository.port";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { buildModulePrompt, buildSystemPrompt } from "../domain/content-prompts";
import { cleanText, parseModuleContent } from "../domain/content-validation";

import { generateJson } from "./generate-json";

export interface GenerateModuleInput {
  courseId: string;
  tenantId: string;
  module: { title: string; description?: string; lessons: { title: string }[] };
  language?: string;
  withQuiz?: boolean;
  withResources?: boolean;
}

/** Génère puis enregistre un module : leçons rédigées, leçon de ressources et quiz, en une seule transaction. */
@Injectable()
export class GenerateModuleContentUseCase {
  constructor(
    private readonly courses: CoursesFacade,
    @Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort,
    @Inject(AI_CONTENT_REPOSITORY) private readonly repository: AiContentRepositoryPort,
  ) {}

  async execute(
    input: GenerateModuleInput,
  ): Promise<{ moduleId: string; lessons: number; questions: number }> {
    const course = await this.courses.findByIdInTenant(input.courseId, input.tenantId);
    if (String(course.status) !== "DRAFT") throw new CourseNotDraftError();

    const withQuiz = input.withQuiz ?? true;
    const withResources = input.withResources ?? true;
    const moduleTitle = cleanText(input.module.title, 150, "module.title");
    const lessonTitles = input.module.lessons.map((lesson, index) =>
      cleanText(lesson.title, 150, `module.lessons[${index}].title`),
    );
    const description = input.module.description?.trim()
      ? cleanText(input.module.description, 500, "module.description")
      : null;

    const json = await generateJson(this.generator, {
      system: buildSystemPrompt(input.language ?? course.sourceLocale),
      user: buildModulePrompt({
        courseTitle: course.title,
        moduleTitle,
        moduleDescription: description ?? undefined,
        lessonTitles,
        withResources,
        withQuiz,
      }),
      maxTokens: 8000,
    });
    // Validation complète avant toute écriture : une réponse invalide laisse la formation intacte.
    const content = parseModuleContent(json, { lessonTitles, withResources, withQuiz });

    return this.repository.createModule(input.courseId, {
      title: moduleTitle,
      description,
      lessons: content.lessons,
      quiz: content.quiz,
    });
  }
}
