import { Injectable, Logger } from "@nestjs/common";
import { DomainError } from "@shared/errors";

import { InsufficientCreditsError } from "../domain/insufficient-credits.error";

import { ConfirmTranslationUseCase } from "./confirm-translation.use-case";
import {
  CannotTranslateToSourceLocaleError,
  EstimateTranslationUseCase,
} from "./estimate-translation.use-case";

/** Nombre maximal de langues cibles par demande (chaque langue est une traduction complète, donc facturée). */
export const MAX_TRANSLATION_TARGETS = 5;

export type CourseTranslationRequestStatus =
  "STARTED" | "SKIPPED" | "INSUFFICIENT_CREDITS" | "FAILED";

export interface CourseTranslationRequestResult {
  locale: string;
  status: CourseTranslationRequestStatus;
  /** Tâche de traduction créée (STARTED). */
  jobId?: string;
  /** Crédits débités à la confirmation (STARTED). */
  credits?: number;
  /** Raison présentable (SKIPPED, INSUFFICIENT_CREDITS, FAILED). */
  message?: string;
}

/**
 * Demande la traduction d'une formation dans plusieurs langues d'un coup : pour chaque langue, estimation puis
 * confirmation par le circuit habituel (débit atomique, grand livre, restitution en cas d'échec). Ne lève jamais :
 * l'appelant (génération IA) a déjà fait son travail et sa facturation, une langue refusée est simplement rapportée.
 */
@Injectable()
export class RequestCourseTranslationsUseCase {
  private readonly logger = new Logger(RequestCourseTranslationsUseCase.name);

  constructor(
    private readonly estimate: EstimateTranslationUseCase,
    private readonly confirm: ConfirmTranslationUseCase,
  ) {}

  async execute(
    tenantId: string,
    courseId: string,
    locales: readonly string[],
  ): Promise<CourseTranslationRequestResult[]> {
    const targets = [
      ...new Set(locales.map((locale) => locale.trim()).filter((locale) => locale.length > 0)),
    ].slice(0, MAX_TRANSLATION_TARGETS);
    const results: CourseTranslationRequestResult[] = [];
    // Séquentiel : chaque débit est atomique, et le solde restant est relu à chaque langue.
    for (const locale of targets) {
      results.push(await this.requestOne(tenantId, courseId, locale));
    }
    return results;
  }

  private async requestOne(
    tenantId: string,
    courseId: string,
    locale: string,
  ): Promise<CourseTranslationRequestResult> {
    try {
      const job = await this.estimate.execute(courseId, tenantId, locale);
      await this.confirm.execute(job.id, tenantId);
      return { locale, status: "STARTED", jobId: job.id, credits: job.estimatedCredits ?? 0 };
    } catch (error) {
      if (error instanceof InsufficientCreditsError) {
        return { locale, status: "INSUFFICIENT_CREDITS", message: error.message };
      }
      if (error instanceof CannotTranslateToSourceLocaleError) {
        return { locale, status: "SKIPPED", message: error.message };
      }
      if (error instanceof DomainError) {
        return { locale, status: "FAILED", message: error.message };
      }
      this.logger.error(`Demande de traduction vers ${locale} en échec : ${String(error)}`);
      return { locale, status: "FAILED", message: "La traduction n'a pas pu être lancée." };
    }
  }
}
