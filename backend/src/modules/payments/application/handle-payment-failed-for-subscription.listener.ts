import { SubscriptionsFacade } from "@modules/subscriptions/subscriptions.facade";
import { Injectable, Logger, Optional } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import { PaymentFailedEvent } from "../payments.events";

import { HandleSavedCardChargeFailedUseCase } from "./handle-saved-card-charge-failed.use-case";

/**
 * RG-02: un échec de renouvellement fait entrer l'abonnement en période de grâce.
 * Exception (ENT-03) : un prélèvement automatique de carte qui échoue après coup est d'abord remplacé par un lien de
 * paiement ; la période de grâce n'est ouverte que si ce relais est impossible.
 */
@Injectable()
export class HandlePaymentFailedForSubscriptionListener {
  private readonly logger = new Logger(HandlePaymentFailedForSubscriptionListener.name);

  constructor(
    private readonly subscriptionsFacade: SubscriptionsFacade,
    @Optional() private readonly savedCardChargeFailed?: HandleSavedCardChargeFailedUseCase,
  ) {}

  @OnEvent("payment.failed")
  async handle(event: PaymentFailedEvent): Promise<void> {
    if (event.payment.type !== "SUBSCRIPTION" || !event.payment.subscriptionId) {
      return;
    }

    if (await this.savedCardChargeFailed?.execute(event.payment)) {
      this.logger.warn(`Prélèvement de carte refusé, lien de paiement envoyé: ${event.payment.subscriptionId}`);
      return;
    }

    await this.subscriptionsFacade.handleRenewalFailure(event.payment.subscriptionId, event.payment.id);
    this.logger.warn(`Échec de paiement d'abonnement traité: ${event.payment.subscriptionId}`);
  }
}
