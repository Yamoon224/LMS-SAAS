import { Injectable } from "@nestjs/common";

import { GetWalletBalanceUseCase } from "./application/get-wallet-balance.use-case";
import { RequestCourseTranslationsUseCase } from "./application/request-course-translations.use-case";
import type { CourseTranslationRequestResult } from "./application/request-course-translations.use-case";
import { RefundCreditsUseCase, SpendCreditsUseCase } from "./application/spend-credits.use-cases";

export { InsufficientCreditsError } from "./domain/insufficient-credits.error";
export type { CourseTranslationRequestResult } from "./application/request-course-translations.use-case";

/**
 * Seule API publique du module ai-translation : consultation du solde de crédits IA, et débit/restitution pour les
 * autres services IA (p. ex. génération de contenu), qui partagent le même portefeuille et le même grand livre.
 */
@Injectable()
export class AiTranslationFacade {
  constructor(
    private readonly getWalletBalanceUseCase: GetWalletBalanceUseCase,
    private readonly spendCreditsUseCase: SpendCreditsUseCase,
    private readonly refundCreditsUseCase: RefundCreditsUseCase,
    private readonly requestCourseTranslationsUseCase: RequestCourseTranslationsUseCase,
  ) {}

  async getWalletBalance(tenantId: string): Promise<number> {
    return this.getWalletBalanceUseCase.execute(tenantId);
  }

  /** Débite `amount` crédits (ligne de grand livre portant `note`). Lève InsufficientCreditsError si le solde manque. */
  async spendCredits(tenantId: string, amount: number, note: string): Promise<void> {
    return this.spendCreditsUseCase.execute(tenantId, amount, note);
  }

  /**
   * Demande la traduction d'une formation vers plusieurs langues (estimation puis confirmation, débit atomique). Ne
   * lève jamais : chaque langue est rapportée STARTED, SKIPPED, INSUFFICIENT_CREDITS ou FAILED.
   */
  async requestCourseTranslations(
    tenantId: string,
    courseId: string,
    locales: readonly string[],
  ): Promise<CourseTranslationRequestResult[]> {
    return this.requestCourseTranslationsUseCase.execute(tenantId, courseId, locales);
  }

  /** Restitue `amount` crédits précédemment débités (ligne REFUND). */
  async refundCredits(tenantId: string, amount: number, note: string): Promise<void> {
    return this.refundCreditsUseCase.execute(tenantId, amount, note);
  }
}
