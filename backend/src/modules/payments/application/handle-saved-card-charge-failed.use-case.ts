import { SubscriptionsFacade } from "@modules/subscriptions/subscriptions.facade";
import { Injectable, Logger } from "@nestjs/common";

import { isSavedCardChargeReference } from "../domain/card-failure";
import type { Payment } from "../domain/payment.entity";
import { pickRenewalMethod } from "../domain/renewal-method";

import { InitiatePaymentUseCase } from "./initiate-payment.use-case";
import { ListAvailableMethodsUseCase } from "./list-available-methods.use-case";
import { RecordSavedCardFailureUseCase } from "./record-saved-card-failure.use-case";

/**
 * ENT-03 : un prélèvement automatique accepté à l'envoi (PENDING) a finalement échoué (webhook ou sondage). Même
 * traitement qu'un refus immédiat : l'échec est compté sur la carte (qui peut être oubliée), puis un lien de paiement
 * remplace le prélèvement et l'entreprise en est prévenue (événement `subscription.renewal-payment-requested`). Le
 * renouvellement reste en attente de ce lien au lieu d'entrer en période de grâce ; si le lien lui-même n'est pas
 * réglé, son échec ou son expiration déclenche la période de grâce comme pour tout paiement d'abonnement.
 *
 * Renvoie `true` quand le lien a pris le relais (l'appelant ne doit pas ouvrir la période de grâce), `false` sinon.
 */
@Injectable()
export class HandleSavedCardChargeFailedUseCase {
  private readonly logger = new Logger(HandleSavedCardChargeFailedUseCase.name);

  constructor(
    private readonly recordCardFailure: RecordSavedCardFailureUseCase,
    private readonly subscriptionsFacade: SubscriptionsFacade,
    private readonly initiatePaymentUseCase: InitiatePaymentUseCase,
    private readonly listAvailableMethodsUseCase: ListAvailableMethodsUseCase,
  ) {}

  /** `payment` : le paiement échoué. Sans effet (false) si ce n'est pas un prélèvement automatique d'abonnement. */
  async execute(payment: Payment): Promise<boolean> {
    if (payment.type !== "SUBSCRIPTION" || !payment.subscriptionId) return false;
    if (!isSavedCardChargeReference(payment.providerReference)) return false;

    await this.recordCardFailure.execute(payment.tenantId, payment.failureReason);

    try {
      const method = pickRenewalMethod(await this.listAvailableMethodsUseCase.execute());
      if (!method) return false;
      const { paymentId, checkout } = await this.initiatePaymentUseCase.execute({
        tenantId: payment.tenantId,
        type: "SUBSCRIPTION",
        method,
        amount: payment.amount,
        currency: payment.currency,
        objectId: payment.subscriptionId,
        subscriptionId: payment.subscriptionId,
      });
      await this.subscriptionsFacade.attachRenewalPayment(
        payment.subscriptionId,
        paymentId,
        checkout.checkoutUrl ?? null,
        payment.currency,
      );
      return true;
    } catch (error) {
      this.logger.error(
        `Lien de paiement de remplacement impossible (${payment.subscriptionId}) : ${String(error)}`,
      );
      return false;
    }
  }
}
