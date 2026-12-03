import { Inject, Injectable, Logger } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";

import { classifyCardFailure, removalReason, shouldForgetCard } from "../domain/card-failure";
import { PAYMENT_AUTHORIZATION_REPOSITORY } from "../domain/payment-authorization.repository.port";
import type { PaymentAuthorizationRepositoryPort } from "../domain/payment-authorization.repository.port";
import { SavedCardRemovedEvent } from "../payments.events";

export interface SavedCardFailureOutcome {
  /** Carte oubliée à la suite de cet échec : plus aucun prélèvement automatique ne sera tenté. */
  cardForgotten: boolean;
}

/**
 * ENT-03 : prélèvement automatique refusé. Compte l'échec sur la carte mémorisée, la classe (définitif, provision
 * insuffisante, passager) et oublie la carte quand le seuil est atteint (voir domain/card-failure.ts), puis prévient
 * l'entreprise par l'événement `payment.saved-card-removed`. Une panne ici ne doit jamais bloquer le renouvellement.
 */
@Injectable()
export class RecordSavedCardFailureUseCase {
  private readonly logger = new Logger(RecordSavedCardFailureUseCase.name);

  constructor(
    @Inject(PAYMENT_AUTHORIZATION_REPOSITORY)
    private readonly authorizations: PaymentAuthorizationRepositoryPort,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(tenantId: string, reason: string | null | undefined): Promise<SavedCardFailureOutcome> {
    try {
      const card = await this.authorizations.findForTenant(tenantId);
      if (!card) return { cardForgotten: false };

      const kind = classifyCardFailure(reason);
      const failures = await this.authorizations.recordFailure(tenantId, reason?.trim() || "Refus sans motif");
      if (!shouldForgetCard(kind, failures)) return { cardForgotten: false };

      await this.authorizations.deleteForTenant(tenantId);
      this.eventEmitter.emit("payment.saved-card-removed", new SavedCardRemovedEvent(tenantId, card.last4, removalReason(kind)));
      this.logger.warn(`Carte mémorisée oubliée (${tenantId}) : ${kind}, ${failures} échec(s) consécutif(s).`);
      return { cardForgotten: true };
    } catch (error) {
      this.logger.error(`Enregistrement de l'échec de prélèvement impossible (${tenantId}) : ${String(error)}`);
      return { cardForgotten: false };
    }
  }
}
