import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable } from "@nestjs/common";

import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { buildOutlinePrompt, buildSystemPrompt } from "../domain/content-prompts";
import { parseOutline } from "../domain/content-validation";
import type { GeneratedOutline } from "../domain/generated-content";

import { generateJson } from "./generate-json";

export interface GenerateOutlineInput {
  courseId: string;
  tenantId: string;
  language?: string;
  modulesCount?: number;
  lessonsPerModule?: number;
  audience?: string;
  objectives?: string;
}

/** Propose un plan (fiche et modules) à partir du titre de la formation. Rien n'est enregistré. */
@Injectable()
export class GenerateCourseOutlineUseCase {
  constructor(
    private readonly courses: CoursesFacade,
    @Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort,
  ) {}

  async execute(input: GenerateOutlineInput): Promise<GeneratedOutline> {
    const course = await this.courses.findByIdInTenant(input.courseId, input.tenantId);
    const modulesCount = input.modulesCount ?? 3;
    const lessonsPerModule = input.lessonsPerModule ?? 3;
    const language = input.language ?? course.sourceLocale;

    const json = await generateJson(this.generator, {
      system: buildSystemPrompt(language),
      user: buildOutlinePrompt({
        title: course.title,
        subtitle: course.subtitle,
        description: course.description,
        modulesCount,
        lessonsPerModule,
        audience: input.audience,
        objectives: input.objectives,
      }),
      maxTokens: 3000,
    });
    return parseOutline(json, { modulesCount, lessonsPerModule });
  }
}
