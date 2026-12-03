import type { SubscriptionsFacade } from "@modules/subscriptions/subscriptions.facade";

import type { PaymentType } from "../domain/payment-method";
import { Payment } from "../domain/payment.entity";

import { HandleSavedCardChargeFailedUseCase } from "./handle-saved-card-charge-failed.use-case";
import type { InitiatePaymentUseCase } from "./initiate-payment.use-case";
import type { ListAvailableMethodsUseCase } from "./list-available-methods.use-case";
import type { RecordSavedCardFailureUseCase } from "./record-saved-card-failure.use-case";

const failedPayment = (
  reference: string,
  type: PaymentType = "SUBSCRIPTION",
  subscriptionId: string | null = "sub-1",
) =>
  Payment.fromPersistence({
    id: "pay-1",
    tenantId: "t1",
    providerId: "prov-1",
    type,
    method: "CARD",
    amount: 25000,
    currency: "XOF",
    providerFee: 0,
    commissionAmount: 0,
    providerReference: reference,
    status: "FAILED",
    failureReason: "Insufficient Funds",
    subscriptionId,
    enrollmentId: null,
    creditPackId: null,
  });

function setup(opts: { methods?: unknown[]; initiateError?: Error } = {}) {
  const record = { execute: jest.fn().mockResolvedValue({ cardForgotten: false }) };
  const facade = { attachRenewalPayment: jest.fn().mockResolvedValue(undefined) };
  const initiate = {
    execute: opts.initiateError
      ? jest.fn().mockRejectedValue(opts.initiateError)
      : jest.fn().mockResolvedValue({ paymentId: "pay-2", checkout: { checkoutUrl: "https://pay.test/x" } }),
  };
  const methods = { execute: jest.fn().mockResolvedValue(opts.methods ?? ["CARD"]) };
  const useCase = new HandleSavedCardChargeFailedUseCase(
    record as unknown as RecordSavedCardFailureUseCase,
    facade as unknown as SubscriptionsFacade,
    initiate as unknown as InitiatePaymentUseCase,
    methods as unknown as ListAvailableMethodsUseCase,
  );
  return { useCase, record, facade, initiate };
}

describe("HandleSavedCardChargeFailedUseCase", () => {
  it("ignore un paiement qui n'est pas un prélèvement automatique", async () => {
    const { useCase, record, initiate } = setup();
    await expect(useCase.execute(failedPayment("subscription_abc"))).resolves.toBe(false);
    expect(record.execute).not.toHaveBeenCalled();
    expect(initiate.execute).not.toHaveBeenCalled();
  });

  it("ignore un autre type de paiement ou un paiement sans abonnement", async () => {
    const { useCase, record } = setup();
    await expect(useCase.execute(failedPayment("autocharge_a", "CREDIT_PURCHASE"))).resolves.toBe(false);
    await expect(useCase.execute(failedPayment("autocharge_a", "SUBSCRIPTION", null))).resolves.toBe(false);
    expect(record.execute).not.toHaveBeenCalled();
  });

  it("compte l'échec puis rattache un lien de paiement au renouvellement", async () => {
    const { useCase, record, facade, initiate } = setup();
    await expect(useCase.execute(failedPayment("autocharge_a"))).resolves.toBe(true);
    expect(record.execute).toHaveBeenCalledWith("t1", "Insufficient Funds");
    expect(initiate.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        tenantId: "t1",
        type: "SUBSCRIPTION",
        amount: 25000,
        currency: "XOF",
        subscriptionId: "sub-1",
      }),
    );
    expect(facade.attachRenewalPayment).toHaveBeenCalledWith("sub-1", "pay-2", "https://pay.test/x", "XOF");
  });

  it("renvoie false (période de grâce) si aucun moyen de paiement n'est disponible", async () => {
    const { useCase, record, facade } = setup({ methods: [] });
    await expect(useCase.execute(failedPayment("autocharge_a"))).resolves.toBe(false);
    expect(record.execute).toHaveBeenCalled();
    expect(facade.attachRenewalPayment).not.toHaveBeenCalled();
  });

  it("renvoie false si le lien ne peut pas être créé", async () => {
    const { useCase, facade } = setup({ initiateError: new Error("provider down") });
    await expect(useCase.execute(failedPayment("autocharge_a"))).resolves.toBe(false);
    expect(facade.attachRenewalPayment).not.toHaveBeenCalled();
  });
});
