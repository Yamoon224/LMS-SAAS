import type { EventEmitter2 } from "@nestjs/event-emitter";

import type {
  PaymentAuthorizationRepositoryPort,
  SavedCardAuthorization,
} from "../domain/payment-authorization.repository.port";
import { SavedCardRemovedEvent } from "../payments.events";

import { RecordSavedCardFailureUseCase } from "./record-saved-card-failure.use-case";

const CARD: SavedCardAuthorization = {
  tenantId: "t1",
  providerCode: "PAYSTACK",
  authorizationCode: "AUTH_secret",
  customerEmail: "owner@acme.test",
  last4: "4081",
  brand: "visa",
};

function setup(card: SavedCardAuthorization | null, failures: number) {
  const authorizations = {
    upsert: jest.fn(),
    findForTenant: jest.fn().mockResolvedValue(card),
    deleteForTenant: jest.fn().mockResolvedValue(true),
    recordFailure: jest.fn().mockResolvedValue(failures),
    resetFailures: jest.fn(),
  } as unknown as PaymentAuthorizationRepositoryPort;
  const emit = jest.fn();
  const useCase = new RecordSavedCardFailureUseCase(authorizations, { emit } as unknown as EventEmitter2);
  return { useCase, authorizations, emit };
}

describe("RecordSavedCardFailureUseCase", () => {
  it("ne fait rien sans carte mémorisée", async () => {
    const { useCase, authorizations, emit } = setup(null, 0);
    await expect(useCase.execute("t1", "Card expired")).resolves.toEqual({ cardForgotten: false });
    expect(authorizations.recordFailure).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it("oublie tout de suite une carte expirée et prévient l'entreprise", async () => {
    const { useCase, authorizations, emit } = setup(CARD, 1);
    await expect(useCase.execute("t1", "Card expired")).resolves.toEqual({ cardForgotten: true });
    expect(authorizations.deleteForTenant).toHaveBeenCalledWith("t1");
    expect(emit).toHaveBeenCalledWith(
      "payment.saved-card-removed",
      new SavedCardRemovedEvent("t1", "4081", "PERMANENT"),
    );
  });

  it("garde la carte après un premier refus pour provision insuffisante", async () => {
    const { useCase, authorizations, emit } = setup(CARD, 1);
    await expect(useCase.execute("t1", "Insufficient Funds")).resolves.toEqual({ cardForgotten: false });
    expect(authorizations.recordFailure).toHaveBeenCalledWith("t1", "Insufficient Funds");
    expect(authorizations.deleteForTenant).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it("oublie la carte au deuxième refus consécutif pour provision insuffisante", async () => {
    const { useCase, emit } = setup(CARD, 2);
    await expect(useCase.execute("t1", "Insufficient Funds")).resolves.toEqual({ cardForgotten: true });
    expect(emit).toHaveBeenCalledWith(
      "payment.saved-card-removed",
      new SavedCardRemovedEvent("t1", "4081", "REPEATED"),
    );
  });

  it("tolère un refus passager deux fois, pas trois", async () => {
    expect((await setup(CARD, 2).useCase.execute("t1", "Declined")).cardForgotten).toBe(false);
    expect((await setup(CARD, 3).useCase.execute("t1", "Declined")).cardForgotten).toBe(true);
  });

  it("compte l'échec même sans motif", async () => {
    const { useCase, authorizations } = setup(CARD, 1);
    await useCase.execute("t1", undefined);
    expect(authorizations.recordFailure).toHaveBeenCalledWith("t1", "Refus sans motif");
  });

  it("ne propage jamais une panne de la base", async () => {
    const { useCase, authorizations } = setup(CARD, 1);
    (authorizations.recordFailure as jest.Mock).mockRejectedValue(new Error("db"));
    await expect(useCase.execute("t1", "Card expired")).resolves.toEqual({ cardForgotten: false });
  });
});
