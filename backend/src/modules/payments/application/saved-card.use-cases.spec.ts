import type { EventEmitter2 } from "@nestjs/event-emitter";

import type {
  PaymentAuthorizationRepositoryPort,
  SavedCardAuthorization,
} from "../domain/payment-authorization.repository.port";
import type { PaymentGatewayRegistryPort } from "../domain/payment-gateway-registry.port";
import type { PaymentGateway } from "../domain/payment-gateway.port";
import type { PaymentProviderConfigRepositoryPort } from "../domain/payment-provider-config.repository.port";
import { Payment } from "../domain/payment.entity";
import type { PaymentRepositoryPort } from "../domain/payment.repository.port";

import { ProcessWebhookUseCase } from "./process-webhook.use-case";
import type { RecordSavedCardFailureUseCase } from "./record-saved-card-failure.use-case";
import {
  ChargeSavedCardUseCase,
  ForgetSavedCardUseCase,
  GetSavedCardUseCase,
} from "./saved-card.use-cases";

const CARD: SavedCardAuthorization = {
  tenantId: "t1",
  providerCode: "PAYSTACK",
  authorizationCode: "AUTH_secret",
  customerEmail: "owner@acme.test",
  last4: "4081",
  brand: "visa",
};

function pending(type: "SUBSCRIPTION" | "COURSE_ENROLLMENT" = "SUBSCRIPTION"): Payment {
  return Payment.fromPersistence({
    id: "pay-1",
    tenantId: "t1",
    providerId: "prov-1",
    type,
    method: "CARD",
    amount: 25000,
    currency: "XOF",
    providerFee: 0,
    commissionAmount: 0,
    providerReference: "ref-1",
    status: "PENDING",
    subscriptionId: "s1",
    enrollmentId: null,
    creditPackId: null,
  });
}

type GatewayStub = { chargeAuthorization?: jest.Mock };

function setupCharge(gateway: GatewayStub | null, card: SavedCardAuthorization | null = CARD) {
  const authorizations: PaymentAuthorizationRepositoryPort = {
    upsert: jest.fn(),
    findForTenant: jest.fn().mockResolvedValue(card),
    deleteForTenant: jest.fn().mockResolvedValue(true),
    recordFailure: jest.fn().mockResolvedValue(1),
    resetFailures: jest.fn().mockResolvedValue(undefined),
  };
  const registry: PaymentGatewayRegistryPort = {
    resolveForMethod: jest.fn(),
    findByCode: jest.fn().mockResolvedValue(gateway ? { code: "PAYSTACK", ...gateway } : null),
  };
  const configs = {
    findByCode: jest.fn().mockResolvedValue({ id: "prov-1" }),
  } as unknown as PaymentProviderConfigRepositoryPort;
  const created = pending();
  const payments = {
    create: jest.fn().mockResolvedValue(created),
    save: jest.fn(),
  } as unknown as PaymentRepositoryPort;
  const recordFailure = { execute: jest.fn().mockResolvedValue({ cardForgotten: false }) };
  const useCase = new ChargeSavedCardUseCase(
    authorizations,
    registry,
    configs,
    payments,
    recordFailure as unknown as RecordSavedCardFailureUseCase,
  );
  return { useCase, authorizations, payments, created, recordFailure };
}

const INPUT = { tenantId: "t1", subscriptionId: "s1", amount: 25000, currency: "XOF" };

describe("ChargeSavedCardUseCase", () => {
  it("renvoie null sans carte mémorisée (bascule sur le lien)", async () => {
    const { useCase, payments } = setupCharge({ chargeAuthorization: jest.fn() }, null);
    await expect(useCase.execute(INPUT)).resolves.toBeNull();
    expect(payments.create).not.toHaveBeenCalled();
  });

  it("renvoie null si le fournisseur ne sait pas prélever (pas de chargeAuthorization)", async () => {
    const { useCase, payments } = setupCharge({});
    await expect(useCase.execute(INPUT)).resolves.toBeNull();
    expect(payments.create).not.toHaveBeenCalled();
  });

  it("crée le paiement CARD en attente AVANT l'appel puis prélève avec le code déchiffré et le montant entier", async () => {
    const order: string[] = [];
    const charge = jest.fn().mockImplementation(async () => {
      order.push("charge");
      return { providerReference: "x", status: "PENDING" };
    });
    const { useCase, payments } = setupCharge({ chargeAuthorization: charge });
    (payments.create as jest.Mock).mockImplementation(async () => {
      order.push("create");
      return pending();
    });

    await expect(useCase.execute(INPUT)).resolves.toEqual({ paymentId: "pay-1" });

    expect(order).toEqual(["create", "charge"]);
    const created = (payments.create as jest.Mock).mock.calls[0][0];
    expect(created).toMatchObject({
      type: "SUBSCRIPTION",
      method: "CARD",
      amount: 25000,
      currency: "XOF",
      subscriptionId: "s1",
    });
    expect(charge.mock.calls[0][0]).toMatchObject({
      authorizationCode: "AUTH_secret",
      customerEmail: "owner@acme.test",
      amount: 25000,
      currency: "XOF",
      reference: created.providerReference,
    });
  });

  it("marque le paiement échoué et renvoie null si la carte est refusée", async () => {
    const charge = jest.fn().mockResolvedValue({ providerReference: "x", status: "FAILED" });
    const { useCase, payments, created } = setupCharge({ chargeAuthorization: charge });
    await expect(useCase.execute(INPUT)).resolves.toBeNull();
    expect(created.status).toBe("FAILED");
    expect(payments.save).toHaveBeenCalledWith(created);
  });

  it("marque le paiement échoué et renvoie null en cas d'erreur réseau", async () => {
    const charge = jest.fn().mockRejectedValue(new Error("timeout"));
    const { useCase, created } = setupCharge({ chargeAuthorization: charge });
    await expect(useCase.execute(INPUT)).resolves.toBeNull();
    expect(created.status).toBe("FAILED");
  });

  it("référence le prélèvement avec le préfixe autocharge_ pour le distinguer d'un paiement par lien", async () => {
    const charge = jest.fn().mockResolvedValue({ providerReference: "x", status: "PENDING" });
    const { useCase, payments } = setupCharge({ chargeAuthorization: charge });
    await useCase.execute(INPUT);
    const created = (payments.create as jest.Mock).mock.calls[0][0];
    expect(created.providerReference).toMatch(/^autocharge_/);
    expect(charge.mock.calls[0][0].reference).toBe(created.providerReference);
  });

  it("transmet le motif de refus du fournisseur au comptage d'échecs", async () => {
    const charge = jest
      .fn()
      .mockResolvedValue({ providerReference: "x", status: "FAILED", failureReason: "Insufficient Funds" });
    const { useCase, recordFailure, created } = setupCharge({ chargeAuthorization: charge });
    await expect(useCase.execute(INPUT)).resolves.toBeNull();
    expect(recordFailure.execute).toHaveBeenCalledWith("t1", "Insufficient Funds");
    expect(created.failureReason).toBe("Insufficient Funds");
  });

  it("transmet le message d'erreur du fournisseur quand l'appel est rejeté", async () => {
    const charge = jest.fn().mockRejectedValue(new Error("Échec du prélèvement : Invalid authorization code."));
    const { useCase, recordFailure } = setupCharge({ chargeAuthorization: charge });
    await expect(useCase.execute(INPUT)).resolves.toBeNull();
    expect(recordFailure.execute).toHaveBeenCalledWith("t1", expect.stringContaining("Invalid authorization code"));
  });

  it("remet le compteur d'échecs à zéro après un prélèvement réussi, sans compter d'échec", async () => {
    const charge = jest.fn().mockResolvedValue({ providerReference: "x", status: "SUCCEEDED" });
    const { useCase, authorizations, recordFailure } = setupCharge({ chargeAuthorization: charge });
    await expect(useCase.execute(INPUT)).resolves.toEqual({ paymentId: "pay-1" });
    expect(authorizations.resetFailures).toHaveBeenCalledWith("t1");
    expect(recordFailure.execute).not.toHaveBeenCalled();
  });

  it("ne compte pas d'échec tant que le prélèvement est seulement en attente", async () => {
    const charge = jest.fn().mockResolvedValue({ providerReference: "x", status: "PENDING" });
    const { useCase, authorizations, recordFailure } = setupCharge({ chargeAuthorization: charge });
    await useCase.execute(INPUT);
    expect(recordFailure.execute).not.toHaveBeenCalled();
    expect(authorizations.resetFailures).not.toHaveBeenCalled();
  });
});

describe("GetSavedCardUseCase / ForgetSavedCardUseCase", () => {
  it("n'expose jamais le code d'autorisation", async () => {
    const { authorizations } = setupCharge({});
    const summary = await new GetSavedCardUseCase(authorizations).execute("t1");
    expect(summary).toEqual({ providerCode: "PAYSTACK", last4: "4081", brand: "visa" });
    expect(JSON.stringify(summary)).not.toContain("AUTH_secret");
  });

  it("oublie la carte", async () => {
    const { authorizations } = setupCharge({});
    await new ForgetSavedCardUseCase(authorizations).execute("t1");
    expect(authorizations.deleteForTenant).toHaveBeenCalledWith("t1");
  });
});

describe("ProcessWebhookUseCase - mémorisation de la carte (ENT-03)", () => {
  function run(payment: Payment, authorization: unknown, upsert: jest.Mock) {
    const gateway = {
      code: "PAYSTACK",
      verify: jest.fn().mockResolvedValue({
        providerReference: "ref-1",
        status: "SUCCEEDED",
        amount: 25000,
        currency: "XOF",
        providerFee: 100,
        authorization,
      }),
    } as unknown as PaymentGateway;
    const repo = { save: jest.fn() } as unknown as PaymentRepositoryPort;
    const useCase = new ProcessWebhookUseCase(
      {} as PaymentGatewayRegistryPort,
      repo,
      { emit: jest.fn() } as unknown as EventEmitter2,
      {} as never,
      { upsert } as unknown as PaymentAuthorizationRepositoryPort,
    );
    return useCase.settlePending(gateway, payment);
  }

  const AUTH = { code: "AUTH_x", customerEmail: "o@a.test", last4: "4081", brand: "visa" };

  it("mémorise l'autorisation après un paiement d'abonnement réussi", async () => {
    const upsert = jest.fn().mockResolvedValue(undefined);
    await run(pending("SUBSCRIPTION"), AUTH, upsert);
    expect(upsert).toHaveBeenCalledWith({
      tenantId: "t1",
      providerCode: "PAYSTACK",
      authorizationCode: "AUTH_x",
      customerEmail: "o@a.test",
      last4: "4081",
      brand: "visa",
    });
  });

  it("ne mémorise rien pour un paiement qui n'est pas un abonnement", async () => {
    const upsert = jest.fn();
    await run(pending("COURSE_ENROLLMENT"), AUTH, upsert);
    expect(upsert).not.toHaveBeenCalled();
  });

  it("un échec de mémorisation n'invalide pas le paiement encaissé", async () => {
    const upsert = jest.fn().mockRejectedValue(new Error("db"));
    const payment = pending("SUBSCRIPTION");
    await expect(run(payment, AUTH, upsert)).resolves.toBe("SUCCEEDED");
    expect(payment.status).toBe("SUCCEEDED");
  });
});
