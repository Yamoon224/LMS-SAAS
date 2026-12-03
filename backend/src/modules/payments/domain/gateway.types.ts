import type { PaymentMethod } from "./payment-method";

export interface PaymentOrder {
  /** Référence unique générée par la plateforme, jamais par le fournisseur (section 9.6). */
  reference: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  /** Métadonnées transmises au fournisseur et renvoyées telles quelles dans le webhook (tenant, type, objet). */
  metadata: { tenantId: string; type: string; objectId: string };
  customerEmail?: string;
  callbackUrl?: string;
}

export interface Checkout {
  /** URL de paiement (carte) ou instructions affichées (mobile money asynchrone). */
  checkoutUrl?: string;
  providerReference: string;
  /** true si le moyen de paiement est asynchrone (mobile money: validation sur le téléphone, section 9.6). */
  isAsync: boolean;
}

/** ENT-03 : autorisation réutilisable (carte) renvoyée par le fournisseur après un paiement par carte réussi. */
export interface ReusableAuthorization {
  code: string;
  customerEmail: string;
  last4?: string;
  brand?: string;
}

export interface PaymentResult {
  providerReference: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  amount: number;
  currency: string;
  providerFee: number;
  /** Présente seulement si le fournisseur autorise le prélèvement récurrent sur cette carte. */
  authorization?: ReusableAuthorization;
}

/** ENT-03 : prélèvement d'une carte mémorisée, sans action du payeur. */
export interface RecurringChargeRequest {
  reference: string;
  amount: number;
  currency: string;
  authorizationCode: string;
  customerEmail: string;
  metadata: { tenantId: string; type: string; objectId: string };
}

export interface RecurringChargeResult {
  providerReference: string;
  /** SUCCEEDED / FAILED : issue immédiate ; PENDING : confirmation à venir (webhook ou sondage). */
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  /** Motif de refus renvoyé par le fournisseur (texte libre) quand `status` est FAILED ; sert à classer l'échec. */
  failureReason?: string;
}

export interface RefundRequest {
  providerReference: string;
  amount: number;
  reason?: string;
}

export interface RefundResult {
  providerRefundReference: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED";
}

/** Événement brut reçu d'un webhook, avant interprétation (BE-05: stockage brut des événements reçus). */
export interface RawWebhookEvent {
  headers: Record<string, string>;
  rawBody: string;
}

export type WebhookEventType =
  | "PAYMENT_SUCCEEDED"
  | "PAYMENT_FAILED"
  | "REFUND_PROCESSED"
  | "SUBSCRIPTION_RENEWAL_FAILED"
  | "UNKNOWN";

export interface ParsedWebhookEvent {
  type: WebhookEventType;
  providerReference: string;
  rawPayload: unknown;
}
