import { DomainError } from "./domain-error";

/** Thrown by the tenant guard when the request's tenant cannot be resolved or is inactive. */
export class TenantNotResolvedError extends DomainError {
  readonly code = "TENANT_NON_RESOLU";
}

/** Thrown when a JWT's tenant claim does not match the tenant resolved from the Host header (BE-01). */
export class TenantMismatchError extends DomainError {
  readonly code = "TENANT_MISMATCH";
}

/** Thrown by the subscription guard when the tenant has no valid subscription (BE-02, RG-01). */
export class SubscriptionRequiredError extends DomainError {
  readonly code = "ABONNEMENT_REQUIS";
}

/** Thrown by the quota guard when a plan limit is reached before a creation (BE-03, RG-03). */
export class QuotaExceededError extends DomainError {
  readonly code = "QUOTA_DEPASSE";

  constructor(
    message: string,
    public readonly quotaName: string,
  ) {
    super(message);
  }
}

/** Thrown when the caller lacks the permission required for the action (RBAC). */
export class ForbiddenActionError extends DomainError {
  readonly code = "ACTION_INTERDITE";
}

/** Thrown when a requested entity does not exist (or is outside the caller's tenant). */
export class NotFoundDomainError extends DomainError {
  readonly code = "RESSOURCE_INTROUVABLE";
}

/** Base des erreurs de conflit d'état métier : l'API répond 409 avec le `code` de la sous-classe. */
export abstract class ConflictDomainError extends DomainError {}

/** Base des refus faute de crédits ou de solde : l'API répond 402. */
export abstract class PaymentRequiredDomainError extends DomainError {}

/** Base des refus de limitation de débit : l'API répond 429 et l'en-tête Retry-After (secondes). */
export abstract class TooManyRequestsDomainError extends DomainError {
  abstract readonly retryAfterSeconds: number;
}

/** Base des erreurs d'un service externe injoignable ou incohérent : l'API répond 502. */
export abstract class BadGatewayDomainError extends DomainError {}

/** Base des erreurs de fonctionnalité non configurée (clé API absente) : l'API répond 503. */
export abstract class ServiceUnavailableDomainError extends DomainError {}

/** Thrown when an entity is not in a state that allows the requested transition. */
export class InvalidStateTransitionError extends DomainError {
  readonly code = "TRANSITION_INVALIDE";
}
