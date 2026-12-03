import { AiTranslationModule } from "@modules/ai-translation/ai-translation.module";
import { CourseContentModule } from "@modules/course-content/course-content.module";
import { CoursesModule } from "@modules/courses/courses.module";
import { IntegrationsModule } from "@modules/integrations/integrations.module";
import { TenantsModule } from "@modules/tenants/tenants.module";
import { Module } from "@nestjs/common";

import { AiGenerationBilling } from "./application/ai-generation-billing.service";
import { AiJobRunner } from "./application/ai-job-runner.service";
import {
  GetAiReviewStatusUseCase,
  MarkAiContentReviewedUseCase,
} from "./application/ai-review.use-cases";
import {
  GetAiRevenueUseCase,
  GetAiSettingsUseCase,
  GetAiSettingsViewUseCase,
  UpdateAiSettingsUseCase,
} from "./application/ai-settings.use-cases";
import { GenerateCourseOutlineUseCase } from "./application/generate-course-outline.use-case";
import { GenerateCoverUseCase } from "./application/generate-cover.use-case";
import { GenerateExamUseCase } from "./application/generate-exam.use-case";
import { GenerateModuleContentUseCase } from "./application/generate-module-content.use-case";
import { GenerateQuizUseCase } from "./application/generate-quiz.use-case";
import { GetAiContentStatusUseCase } from "./application/get-ai-content-status.use-case";
import { TestAiProviderUseCase } from "./application/test-ai-provider.use-case";
import { AI_ASSET_STORAGE } from "./domain/ai-assets.port";
import { AI_CREDITS, AI_REVENUE_READER, AI_SETTINGS_REPOSITORY } from "./domain/ai-billing.ports";
import { AI_CONTENT_REPOSITORY } from "./domain/ai-content.repository.port";
import { AI_JOB_REPOSITORY } from "./domain/ai-job";
import { AI_RATE_LIMITER, AiRateLimiter } from "./domain/ai-rate-limiter";
import { CONTENT_GENERATOR } from "./domain/content-generator.port";
import { CONTENT_TRANSLATION } from "./domain/content-translation.port";
import { IMAGE_GENERATOR } from "./domain/image-generator.port";
import { RESOURCE_DOCUMENT_RENDERER } from "./domain/resource-document-renderer.port";
import { AiContentPrismaRepository } from "./infrastructure/ai-content.prisma-repository";
import { AiJobPrismaRepository } from "./infrastructure/ai-job.prisma-repository";
import { AiCreditsAdapter } from "./infrastructure/ai-credits.adapter";
import { AiRevenuePrismaReader } from "./infrastructure/ai-revenue.prisma-reader";
import { AiSettingsPrismaRepository } from "./infrastructure/ai-settings.prisma-repository";
import { AiTranslationContentAdapter } from "./infrastructure/ai-translation-content.adapter";
import { AnthropicContentGeneratorAdapter } from "./infrastructure/anthropic-content-generator.adapter";
import { OpenAiImageGeneratorAdapter } from "./infrastructure/openai-image-generator.adapter";
import { PdfKitResourceDocumentRenderer } from "./infrastructure/pdfkit-resource-document.renderer";
import { TenantsAssetStorageAdapter } from "./infrastructure/tenants-asset-storage.adapter";
import { AdminAiProviderController } from "./presentation/admin-ai-provider.controller";
import { AdminAiSettingsController } from "./presentation/admin-ai-settings.controller";
import {
  BusinessAiContentController,
  BusinessAiCoverController,
  BusinessModuleAiContentController,
} from "./presentation/business-ai-content.controller";

/** Génération du contenu pédagogique par IA (plan, modules, quiz, examen) : facturée en crédits, limitée, modérée. */
@Module({
  imports: [
    CoursesModule,
    CourseContentModule,
    IntegrationsModule,
    AiTranslationModule,
    TenantsModule,
  ],
  controllers: [
    BusinessAiContentController,
    BusinessModuleAiContentController,
    BusinessAiCoverController,
    AdminAiSettingsController,
    AdminAiProviderController,
  ],
  providers: [
    GetAiContentStatusUseCase,
    GenerateCourseOutlineUseCase,
    GenerateModuleContentUseCase,
    GenerateExamUseCase,
    GenerateQuizUseCase,
    GenerateCoverUseCase,
    GetAiReviewStatusUseCase,
    MarkAiContentReviewedUseCase,
    TestAiProviderUseCase,
    AiJobRunner,
    AiGenerationBilling,
    GetAiSettingsUseCase,
    GetAiSettingsViewUseCase,
    UpdateAiSettingsUseCase,
    GetAiRevenueUseCase,
    { provide: CONTENT_GENERATOR, useClass: AnthropicContentGeneratorAdapter },
    { provide: AI_CONTENT_REPOSITORY, useClass: AiContentPrismaRepository },
    { provide: AI_JOB_REPOSITORY, useClass: AiJobPrismaRepository },
    { provide: IMAGE_GENERATOR, useClass: OpenAiImageGeneratorAdapter },
    { provide: AI_ASSET_STORAGE, useClass: TenantsAssetStorageAdapter },
    { provide: RESOURCE_DOCUMENT_RENDERER, useClass: PdfKitResourceDocumentRenderer },
    { provide: AI_CREDITS, useClass: AiCreditsAdapter },
    { provide: CONTENT_TRANSLATION, useClass: AiTranslationContentAdapter },
    { provide: AI_SETTINGS_REPOSITORY, useClass: AiSettingsPrismaRepository },
    { provide: AI_REVENUE_READER, useClass: AiRevenuePrismaReader },
    // Singleton : l'état des compteurs vit dans l'instance (en mémoire du processus).
    { provide: AI_RATE_LIMITER, useFactory: () => new AiRateLimiter() },
  ],
})
export class AiContentModule {}
