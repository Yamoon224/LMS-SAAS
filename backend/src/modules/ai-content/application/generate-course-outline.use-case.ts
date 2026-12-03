import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable } from "@nestjs/common";

import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { PROMPT_INPUT_LIMITS } from "../domain/content-moderation";
import { buildOutlinePrompt, buildSystemPrompt } from "../domain/content-prompts";
import { parseOutline } from "../domain/content-validation";
import type { GeneratedOutline } from "../domain/generated-content";

import { AiGenerationBilling } from "./ai-generation-billing.service";
import { assertSafePromptInput, generateJson } from "./generate-json";

export interface GenerateOutlineInput {
  courseId: string;
  tenantId: string;
  /** Utilisateur qui lance la génération (limitation de débit par utilisateur). */
  userId: string;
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
    private readonly billing: AiGenerationBilling,
  ) {}

  async execute(input: GenerateOutlineInput): Promise<GeneratedOutline> {
    const course = await this.courses.findByIdInTenant(input.courseId, input.tenantId);
    assertSafePromptInput("titre", course.title, PROMPT_INPUT_LIMITS.title);
    assertSafePromptInput("sous-titre", course.subtitle, PROMPT_INPUT_LIMITS.subtitle);
    assertSafePromptInput("description", course.description, PROMPT_INPUT_LIMITS.description);
    assertSafePromptInput("public cible", input.audience, PROMPT_INPUT_LIMITS.audience);
    assertSafePromptInput("objectifs", input.objectives, PROMPT_INPUT_LIMITS.objectives);

    const modulesCount = input.modulesCount ?? 3;
    const lessonsPerModule = input.lessonsPerModule ?? 3;
    const language = input.language ?? course.sourceLocale;

    const ticket = await this.billing.open("outline", input);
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
    const outline = parseOutline(json, { modulesCount, lessonsPerModule });
    // Rien n'est enregistré ici : le débit est le dernier geste, après la validation.
    await ticket.charge(course.title);
    return outline;
  }
}
