import { AiTranslationFacade } from "@modules/ai-translation/ai-translation.facade";
import { Injectable, Logger } from "@nestjs/common";

import type {
  ContentTranslationOutcome,
  ContentTranslationPort,
} from "../domain/content-translation.port";

/** Traduction du contenu généré : déléguée à la façade du module de traduction IA (même portefeuille de crédits). */
@Injectable()
export class AiTranslationContentAdapter implements ContentTranslationPort {
  private readonly logger = new Logger(AiTranslationContentAdapter.name);

  constructor(private readonly translation: AiTranslationFacade) {}

  async translate(
    tenantId: string,
    courseId: string,
    locales: readonly string[],
  ): Promise<ContentTranslationOutcome[]> {
    try {
      return await this.translation.requestCourseTranslations(tenantId, courseId, locales);
    } catch (error) {
      this.logger.error(`Traduction du contenu généré impossible : ${String(error)}`);
      return locales.map((locale) => ({
        locale,
        status: "FAILED",
        message: "La traduction n'a pas pu être lancée.",
      }));
    }
  }
}
