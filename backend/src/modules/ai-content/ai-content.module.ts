import { CourseContentModule } from "@modules/course-content/course-content.module";
import { CoursesModule } from "@modules/courses/courses.module";
import { IntegrationsModule } from "@modules/integrations/integrations.module";
import { Module } from "@nestjs/common";

import { GenerateCourseOutlineUseCase } from "./application/generate-course-outline.use-case";
import { GenerateExamUseCase } from "./application/generate-exam.use-case";
import { GenerateModuleContentUseCase } from "./application/generate-module-content.use-case";
import { GenerateQuizUseCase } from "./application/generate-quiz.use-case";
import { GetAiContentStatusUseCase } from "./application/get-ai-content-status.use-case";
import { AI_CONTENT_REPOSITORY } from "./domain/ai-content.repository.port";
import { CONTENT_GENERATOR } from "./domain/content-generator.port";
import { AiContentPrismaRepository } from "./infrastructure/ai-content.prisma-repository";
import { AnthropicContentGeneratorAdapter } from "./infrastructure/anthropic-content-generator.adapter";
import {
  BusinessAiContentController,
  BusinessModuleAiContentController,
} from "./presentation/business-ai-content.controller";

/** Génération du contenu pédagogique par IA (plan, modules, quiz, examen) pour le back-office entreprise. */
@Module({
  imports: [CoursesModule, CourseContentModule, IntegrationsModule],
  controllers: [BusinessAiContentController, BusinessModuleAiContentController],
  providers: [
    GetAiContentStatusUseCase,
    GenerateCourseOutlineUseCase,
    GenerateModuleContentUseCase,
    GenerateExamUseCase,
    GenerateQuizUseCase,
    { provide: CONTENT_GENERATOR, useClass: AnthropicContentGeneratorAdapter },
    { provide: AI_CONTENT_REPOSITORY, useClass: AiContentPrismaRepository },
  ],
})
export class AiContentModule {}
