import { Inject, Injectable, Logger } from "@nestjs/common";
import { nanoid } from "nanoid";

import { PAYMENT_AUTHORIZATION_REPOSITORY } from "../domain/payment-authorization.repository.port";
import type { PaymentAuthorizationRepositoryPort } from "../domain/payment-authorization.repository.port";
import { PAYMENT_GATEWAY_REGISTRY } from "../domain/payment-gateway-registry.port";
import type { PaymentGatewayRegistryPort } from "../domain/payment-gateway-registry.port";
import { isRecurringChargeCapable } from "../domain/payment-gateway.port";
import { PAYMENT_PROVIDER_CONFIG_REPOSITORY } from "../domain/payment-provider-config.repository.port";
import type { PaymentProviderConfigRepositoryPort } from "../domain/payment-provider-config.repository.port";
import { PAYMENT_REPOSITORY } from "../domain/payment.repository.port";
import type { PaymentRepositoryPort } from "../domain/payment.repository.port";

export interface SavedCardSummary {
  providerCode: string;
  last4: string | null;
  brand: string | null;
}

export interface ChargeSavedCardInput {
  tenantId: string;
  subscriptionId: string;
  amount: number;
  currency: string;
}

/**
 * ENT-03 : renouvellement par carte mémorisée. Tente un prélèvement sur la carte de l'entreprise quand le
 * fournisseur le permet (Paystack). Renvoie l'identifiant du paiement créé (PENDING : l'issue est confirmée par le
 * webhook ou le sondage, comme tout paiement, avec re-vérification serveur RG-06), ou `null` quand le prélèvement
 * n'est pas possible (aucune carte, fournisseur non compatible, carte refusée, erreur réseau) : l'appelant bascule
 * alors sur le lien de paiement mobile money / carte.
 */
@Injectable()
export class ChargeSavedCardUseCase {
  private readonly logger = new Logger(ChargeSavedCardUseCase.name);

  constructor(
    @Inject(PAYMENT_AUTHORIZATION_REPOSITORY)
    private readonly authorizations: PaymentAuthorizationRepositoryPort,
    @Inject(PAYMENT_GATEWAY_REGISTRY) private readonly gatewayRegistry: PaymentGatewayRegistryPort,
    @Inject(PAYMENT_PROVIDER_CONFIG_REPOSITORY)
    private readonly providerConfigRepository: PaymentProviderConfigRepositoryPort,
    @Inject(PAYMENT_REPOSITORY) private readonly paymentRepository: PaymentRepositoryPort,
  ) {}

  async execute(input: ChargeSavedCardInput): Promise<{ paymentId: string } | null> {
    try {
      const card = await this.authorizations.findForTenant(input.tenantId);
      if (!card) return null;

      const gateway = await this.gatewayRegistry.findByCode(card.providerCode);
      if (!gateway || !isRecurringChargeCapable(gateway)) return null;
      const providerConfig = await this.providerConfigRepository.findByCode(gateway.code);
      if (!providerConfig) return null;

      // Le paiement est enregistré AVANT l'appel : un webhook rapide retrouve ainsi sa référence.
      const reference = `subscription_${nanoid(16)}`;
      const payment = await this.paymentRepository.create({
        tenantId: input.tenantId,
        providerId: providerConfig.id,
        type: "SUBSCRIPTION",
        method: "CARD",
        amount: input.amount,
        currency: input.currency,
        providerReference: reference,
        subscriptionId: input.subscriptionId,
      });

      try {
        const result = await gateway.chargeAuthorization({
          reference,
          amount: input.amount,
          currency: input.currency,
          authorizationCode: card.authorizationCode,
          customerEmail: card.customerEmail,
          metadata: {
            tenantId: input.tenantId,
            type: "SUBSCRIPTION",
            objectId: input.subscriptionId,
          },
        });
        if (result.status !== "FAILED") return { paymentId: payment.id };
        payment.markFailed("Prélèvement de la carte refusé");
      } catch (error) {
        this.logger.warn(
          `Prélèvement de la carte impossible (${input.tenantId}) : ${String(error)}`,
        );
        payment.markFailed("Prélèvement de la carte impossible");
      }
      // Pas d'événement payment.failed : l'appelant enchaîne sur le lien de paiement, ce n'est pas un échec du renouvellement.
      await this.paymentRepository.save(payment);
      return null;
    } catch (error) {
      this.logger.error(
        `Renouvellement par carte mémorisée en erreur (${input.tenantId}) : ${String(error)}`,
      );
      return null;
    }
  }
}

/** ENT-03 : carte mémorisée de l'entreprise (derniers chiffres uniquement ; jamais le code d'autorisation). */
@Injectable()
export class GetSavedCardUseCase {
  constructor(
    @Inject(PAYMENT_AUTHORIZATION_REPOSITORY)
    private readonly authorizations: PaymentAuthorizationRepositoryPort,
  ) {}

  async execute(tenantId: string): Promise<SavedCardSummary | null> {
    const card = await this.authorizations.findForTenant(tenantId);
    return card ? { providerCode: card.providerCode, last4: card.last4, brand: card.brand } : null;
  }
}

/** ENT-03 : retrait du consentement au prélèvement automatique (le prochain renouvellement passera par un lien). */
@Injectable()
export class ForgetSavedCardUseCase {
  constructor(
    @Inject(PAYMENT_AUTHORIZATION_REPOSITORY)
    private readonly authorizations: PaymentAuthorizationRepositoryPort,
  ) {}

  async execute(tenantId: string): Promise<void> {
    await this.authorizations.deleteForTenant(tenantId);
  }
}
