import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable, Logger } from "@nestjs/common";

import { AI_ASSET_STORAGE } from "../domain/ai-assets.port";
import type { AiAssetStoragePort } from "../domain/ai-assets.port";
import { AI_CONTENT_REPOSITORY } from "../domain/ai-content.repository.port";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import { CONTENT_GENERATOR } from "../domain/content-generator.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";
import { PROMPT_INPUT_LIMITS } from "../domain/content-moderation";
import { buildModulePrompt, buildSystemPrompt } from "../domain/content-prompts";
import { cleanText, parseModuleContent } from "../domain/content-validation";
import type { GeneratedDownload } from "../domain/generated-content";
import { buildResourceDocument, resourceFileLabel } from "../domain/resource-document";
import { RESOURCE_DOCUMENT_RENDERER } from "../domain/resource-document-renderer.port";
import type { ResourceDocumentRendererPort } from "../domain/resource-document-renderer.port";

import { AiGenerationBilling, chargeThenSave } from "./ai-generation-billing.service";
import { assertSafePromptInput, generateJson } from "./generate-json";

export interface GenerateModuleInput {
  courseId: string;
  tenantId: string;
  /** Utilisateur qui lance la génération (limitation de débit par utilisateur). */
  userId: string;
  module: { title: string; description?: string; lessons: { title: string }[] };
  language?: string;
  withQuiz?: boolean;
  withResources?: boolean;
}

/** Génère puis enregistre un module : leçons rédigées, leçon de ressources et quiz, en une seule transaction. */
@Injectable()
export class GenerateModuleContentUseCase {
  private readonly logger = new Logger(GenerateModuleContentUseCase.name);

  constructor(
    private readonly courses: CoursesFacade,
    @Inject(CONTENT_GENERATOR) private readonly generator: ContentGeneratorPort,
    @Inject(AI_CONTENT_REPOSITORY) private readonly repository: AiContentRepositoryPort,
    private readonly billing: AiGenerationBilling,
    @Inject(RESOURCE_DOCUMENT_RENDERER) private readonly renderer: ResourceDocumentRendererPort,
    @Inject(AI_ASSET_STORAGE) private readonly assets: AiAssetStoragePort,
  ) {}

  async execute(
    input: GenerateModuleInput,
  ): Promise<{ moduleId: string; lessons: number; questions: number }> {
    const course = await this.courses.findByIdInTenant(input.courseId, input.tenantId);

    const withQuiz = input.withQuiz ?? true;
    const withResources = input.withResources ?? true;
    const moduleTitle = cleanText(input.module.title, 150, "module.title");
    const lessonTitles = input.module.lessons.map((lesson, index) =>
      cleanText(lesson.title, 150, `module.lessons[${index}].title`),
    );
    const description = input.module.description?.trim()
      ? cleanText(input.module.description, 500, "module.description")
      : null;

    assertSafePromptInput("titre de la formation", course.title, PROMPT_INPUT_LIMITS.title);
    assertSafePromptInput("titre du module", moduleTitle, PROMPT_INPUT_LIMITS.moduleTitle);
    assertSafePromptInput("description du module", description, PROMPT_INPUT_LIMITS.subtitle);
    lessonTitles.forEach((title, index) =>
      assertSafePromptInput(`leçon ${index + 1}`, title, PROMPT_INPUT_LIMITS.lessonTitle),
    );

    const ticket = await this.billing.open("module", input);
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

    // Document téléchargeable : le PDF est produit avant le débit (calcul local), stocké après.
    const language = input.language ?? course.sourceLocale;
    const resourcesLesson = withResources ? content.lessons[content.lessons.length - 1] : undefined;
    const pdf = resourcesLesson
      ? await this.renderResourcePdf(
          course.title,
          moduleTitle,
          resourcesLesson.contentHtml,
          language,
        )
      : null;

    return chargeThenSave(ticket, moduleTitle, async () => {
      const downloads: GeneratedDownload[] = [];
      if (pdf) {
        const download = await this.storeDownload(pdf, resourceFileLabel(language), moduleTitle);
        if (download) downloads.push(download);
      }
      try {
        return await this.repository.createModule(input.courseId, {
          title: moduleTitle,
          description,
          lessons: content.lessons,
          quiz: content.quiz,
          downloads,
        });
      } catch (error) {
        // Compensation : la transaction a échoué, aucun module ne référence plus ces fichiers.
        await this.discardDownloads(downloads);
        throw error;
      }
    });
  }

  /** Supprime les fichiers déjà stockés ; un échec de nettoyage est journalisé mais ne masque jamais l'erreur d'origine. */
  private async discardDownloads(downloads: GeneratedDownload[]): Promise<void> {
    await Promise.all(
      downloads.map((download) =>
        this.assets
          .remove(download.url)
          .catch((error: unknown) =>
            this.logger.warn(
              `Suppression du fichier orphelin ${download.url} impossible : ${String(error)}`,
            ),
          ),
      ),
    );
  }

  /** Un échec de rendu ou de stockage du PDF ne fait pas échouer le module : il garde sa leçon de ressources en texte. */
  private async renderResourcePdf(
    courseTitle: string,
    moduleTitle: string,
    html: string,
    language: string,
  ): Promise<Buffer | null> {
    try {
      return await this.renderer.render(
        buildResourceDocument({ courseTitle, moduleTitle, html, language }),
      );
    } catch (error) {
      this.logger.warn(`Rendu du PDF de ressources impossible : ${String(error)}`);
      return null;
    }
  }

  private async storeDownload(
    pdf: Buffer,
    label: string,
    moduleTitle: string,
  ): Promise<GeneratedDownload | null> {
    try {
      const url = await this.assets.storePdf(pdf);
      return {
        title: `${label} (PDF)`,
        contentHtml: `<p>${label} : ${moduleTitle.replace(/[<>&]/g, "")}</p>`,
        url,
      };
    } catch (error) {
      this.logger.warn(`Stockage du PDF de ressources impossible : ${String(error)}`);
      return null;
    }
  }
}
