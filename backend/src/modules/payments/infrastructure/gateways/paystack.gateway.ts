import { createHmac, timingSafeEqual } from "node:crypto";

import { Injectable, Logger } from "@nestjs/common";

import type {
  Checkout,
  ParsedWebhookEvent,
  PaymentOrder,
  PaymentResult,
  RawWebhookEvent,
  RecurringChargeRequest,
  RecurringChargeResult,
  RefundRequest,
  RefundResult,
  WebhookEventType,
} from "../../domain/gateway.types";
import type { RecurringChargeCapable, RefundCapableGateway } from "../../domain/payment-gateway.port";
import type { PaymentMethod } from "../../domain/payment-method";

interface PaystackChargeResponse {
  status: boolean;
  message?: string;
  data: {
    reference: string;
    authorization_url?: string;
    status: string;
    /** Motif lisible du refus (ex. « Insufficient Funds »). */
    gateway_response?: string;
    message?: string | null;
    amount: number;
    currency: string;
    fees?: number;
    /** Carte utilisée ; `reusable` indique qu'elle peut être prélevée sans action du payeur (ENT-03). */
    authorization?: {
      authorization_code?: string;
      reusable?: boolean;
      channel?: string;
      last4?: string;
      brand?: string;
    };
    customer?: { email?: string };
  };
}

/**
 * Adaptateur Paystack (fournisseur principal, section 9.2) : cartes et
 * mobile money en XOF, prélèvements récurrents par carte. L'URL de base et
 * la clé secrète sont injectées pour rester testables sans appel réseau réel.
 */
@Injectable()
export class PaystackGateway implements RefundCapableGateway, RecurringChargeCapable {
  readonly code = "PAYSTACK";
  readonly supportedMethods: readonly PaymentMethod[] = [
    "CARD",
    "ORANGE_MONEY",
    "MTN_MOMO",
    "MOOV_MONEY",
  ];

  private readonly logger = new Logger(PaystackGateway.name);
  private readonly baseUrl = process.env.PAYSTACK_BASE_URL ?? "https://api.paystack.co";

  constructor(private readonly secretKey: string) {}

  async initiate(order: PaymentOrder): Promise<Checkout> {
    const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
      method: "POST",
      headers: this.authHeaders(),
      body: JSON.stringify({
        reference: order.reference,
        amount: order.amount,
        currency: order.currency,
        email: order.customerEmail ?? "no-reply@votredomaine.local",
        callback_url: order.callbackUrl,
        metadata: order.metadata,
      }),
    });

    const body = (await response.json()) as PaystackChargeResponse;
    if (!response.ok || !body.status) {
      throw new Error(`Échec d'initialisation Paystack pour la référence ${order.reference}.`);
    }

    return {
      checkoutUrl: body.data.authorization_url,
      providerReference: body.data.reference,
      isAsync: order.method !== "CARD",
    };
  }

  async verify(providerReference: string): Promise<PaymentResult> {
    const response = await fetch(`${this.baseUrl}/transaction/verify/${providerReference}`, {
      headers: this.authHeaders(),
    });

    const body = (await response.json()) as PaystackChargeResponse;
    if (!response.ok) {
      throw new Error(`Échec de vérification Paystack pour la référence ${providerReference}.`);
    }

    const status = this.mapStatus(body.data.status);
    const card = body.data.authorization;
    const email = body.data.customer?.email;
    // Seule une carte réutilisable, confirmée par un paiement réussi, peut servir au prélèvement automatique.
    const authorization =
      status === "SUCCEEDED" && card?.reusable && card.channel === "card" && card.authorization_code && email
        ? { code: card.authorization_code, customerEmail: email, last4: card.last4, brand: card.brand }
        : undefined;

    return {
      providerReference: body.data.reference,
      status,
      amount: body.data.amount,
      currency: body.data.currency,
      providerFee: body.data.fees ?? 0,
      ...(authorization ? { authorization } : {}),
    };
  }

  /** ENT-03 : prélèvement d'une carte mémorisée (POST /transaction/charge_authorization), sans action du payeur. */
  async chargeAuthorization(request: RecurringChargeRequest): Promise<RecurringChargeResult> {
    const response = await fetch(`${this.baseUrl}/transaction/charge_authorization`, {
      method: "POST",
      headers: this.authHeaders(),
      body: JSON.stringify({
        reference: request.reference,
        amount: request.amount,
        currency: request.currency,
        email: request.customerEmail,
        authorization_code: request.authorizationCode,
        metadata: request.metadata,
      }),
    });

    const body = (await response.json()) as PaystackChargeResponse;
    if (!response.ok || !body.status || !body.data) {
      // Le message du fournisseur (ex. « Invalid authorization code ») sert à classer l'échec côté appelant.
      const detail = body.message ? ` : ${body.message}` : "";
      throw new Error(`Échec du prélèvement Paystack pour la référence ${request.reference}${detail}.`);
    }
    const status = this.mapStatus(body.data.status);
    const failureReason = body.data.gateway_response ?? body.data.message ?? body.message;
    return {
      providerReference: body.data.reference,
      status,
      ...(status === "FAILED" && failureReason ? { failureReason } : {}),
    };
  }

  async refund(request: RefundRequest): Promise<RefundResult> {
    const response = await fetch(`${this.baseUrl}/refund`, {
      method: "POST",
      headers: this.authHeaders(),
      body: JSON.stringify({ transaction: request.providerReference, amount: request.amount }),
    });

    const body = (await response.json()) as { status: boolean; data: { status: string; id: string } };
    if (!response.ok || !body.status) {
      throw new Error(`Échec de remboursement Paystack pour la référence ${request.providerReference}.`);
    }

    return {
      providerRefundReference: String(body.data.id),
      status: body.data.status === "processed" ? "SUCCEEDED" : "PENDING",
    };
  }

  /** BE-05: HMAC SHA-512 de la clé secrète sur le corps brut, comparé en temps constant. */
  verifySignature(event: RawWebhookEvent): boolean {
    const signature = event.headers["x-paystack-signature"];
    if (!signature) return false;

    const expected = createHmac("sha512", this.secretKey).update(event.rawBody).digest("hex");

    const signatureBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    if (signatureBuffer.length !== expectedBuffer.length) return false;

    return timingSafeEqual(signatureBuffer, expectedBuffer);
  }

  parseEvent(event: RawWebhookEvent): ParsedWebhookEvent {
    const payload = JSON.parse(event.rawBody) as {
      event: string;
      data: { reference: string };
    };

    return {
      type: this.mapEventType(payload.event),
      providerReference: payload.data.reference,
      rawPayload: payload,
    };
  }

  private mapStatus(status: string): PaymentResult["status"] {
    if (status === "success") return "SUCCEEDED";
    if (status === "failed" || status === "abandoned") return "FAILED";
    return "PENDING";
  }

  /** Événements de renouvellement par carte (ADM-17, section 9.6). */
  private mapEventType(event: string): WebhookEventType {
    switch (event) {
      case "charge.success":
        return "PAYMENT_SUCCEEDED";
      case "invoice.payment_failed":
        return "SUBSCRIPTION_RENEWAL_FAILED";
      case "refund.processed":
        return "REFUND_PROCESSED";
      default:
        this.logger.debug(`Événement Paystack non géré: ${event}`);
        return "UNKNOWN";
    }
  }

  private authHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.secretKey}`,
      "Content-Type": "application/json",
    };
  }
}
