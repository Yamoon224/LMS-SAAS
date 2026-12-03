import {
  AiTranslationFacade,
  InsufficientCreditsError,
} from "@modules/ai-translation/ai-translation.facade";
import { Injectable } from "@nestjs/common";

import type { AiCreditsPort } from "../domain/ai-billing.ports";
import { AiCreditsInsufficientError } from "../domain/ai-content.errors";

/** Portefeuille de crédits IA = celui d'ai-translation, atteint uniquement par sa façade publique. */
@Injectable()
export class AiCreditsAdapter implements AiCreditsPort {
  constructor(private readonly wallet: AiTranslationFacade) {}

  getBalance(tenantId: string): Promise<number> {
    return this.wallet.getWalletBalance(tenantId);
  }

  async spend(tenantId: string, amount: number, note: string): Promise<void> {
    try {
      await this.wallet.spendCredits(tenantId, amount, note);
    } catch (error) {
      // Course entre la vérification et le débit : le solde a été consommé entre-temps.
      if (error instanceof InsufficientCreditsError) {
        throw new AiCreditsInsufficientError(amount, await this.wallet.getWalletBalance(tenantId));
      }
      throw error;
    }
  }

  refund(tenantId: string, amount: number, note: string): Promise<void> {
    return this.wallet.refundCredits(tenantId, amount, note);
  }
}
