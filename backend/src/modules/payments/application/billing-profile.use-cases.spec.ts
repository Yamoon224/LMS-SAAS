import type { LearnerBillingProfileRepositoryPort } from "../domain/sale-quote.ports";

import {
  InvalidBillingProfileError,
  LearnerBillingProfileUseCases,
} from "./billing-profile.use-cases";

function setup(existing: Awaited<ReturnType<LearnerBillingProfileRepositoryPort["find"]>> = null) {
  const repository: LearnerBillingProfileRepositoryPort = {
    find: jest.fn().mockResolvedValue(existing),
    save: jest.fn().mockResolvedValue(undefined),
  };
  return { useCases: new LearnerBillingProfileUseCases(repository), repository };
}

describe("LearnerBillingProfileUseCases", () => {
  it("renvoie un profil vide quand l'apprenant n'a rien saisi", async () => {
    const { useCases } = setup();
    await expect(useCases.get("u1")).resolves.toEqual({
      companyName: null,
      taxId: null,
      address: null,
    });
  });

  it("enregistre le profil normalisé de l'apprenant connecté", async () => {
    const { useCases, repository } = setup();
    const saved = await useCases.save("u1", {
      companyName: "  Acme  SARL ",
      taxId: "CI-123",
      address: "",
    });
    expect(saved).toEqual({ companyName: "Acme SARL", taxId: "CI-123", address: null });
    expect(repository.save).toHaveBeenCalledWith("u1", saved);
  });

  it("refuse un NIF invalide sans rien enregistrer", async () => {
    const { useCases, repository } = setup();
    await expect(useCases.save("u1", { taxId: "<b>x</b>" })).rejects.toBeInstanceOf(
      InvalidBillingProfileError,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });
});
