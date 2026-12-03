import { CreditWallet } from "../domain/credit-wallet.entity";
import type { CreditWalletRepositoryPort } from "../domain/credit-wallet.repository.port";
import { InsufficientCreditsError } from "../domain/insufficient-credits.error";

import { RefundCreditsUseCase, SpendCreditsUseCase } from "./spend-credits.use-cases";

function build(balance: number) {
  const wallet = CreditWallet.fromPersistence({ id: "w1", tenantId: "t1", balance });
  const repository: jest.Mocked<CreditWalletRepositoryPort> = {
    findByTenantId: jest.fn().mockResolvedValue(wallet),
    createForTenant: jest.fn(),
    save: jest.fn().mockResolvedValue(undefined),
    recordLedgerEntry: jest.fn().mockResolvedValue(undefined),
    listLedgerForTenant: jest.fn(),
  };
  return { wallet, repository };
}

describe("SpendCreditsUseCase", () => {
  it("débite le solde et trace une ligne négative avec la note", async () => {
    const { wallet, repository } = build(100);
    await new SpendCreditsUseCase(repository).execute("t1", 30, "Génération IA : quiz");
    expect(wallet.balance).toBe(70);
    expect(repository.recordLedgerEntry).toHaveBeenCalledWith({
      walletId: "w1",
      type: "DEBIT",
      amount: -30,
      note: "Génération IA : quiz",
    });
  });

  it("refuse un solde insuffisant sans rien écrire", async () => {
    const { repository } = build(10);
    await expect(new SpendCreditsUseCase(repository).execute("t1", 30, "n")).rejects.toBeInstanceOf(
      InsufficientCreditsError,
    );
    expect(repository.save).not.toHaveBeenCalled();
    expect(repository.recordLedgerEntry).not.toHaveBeenCalled();
  });

  it("ignore un montant nul", async () => {
    const { repository } = build(10);
    await new SpendCreditsUseCase(repository).execute("t1", 0, "n");
    expect(repository.save).not.toHaveBeenCalled();
  });
});

describe("RefundCreditsUseCase", () => {
  it("recrédite et trace une ligne REFUND positive", async () => {
    const { wallet, repository } = build(5);
    await new RefundCreditsUseCase(repository).execute("t1", 30, "Restitution");
    expect(wallet.balance).toBe(35);
    expect(repository.recordLedgerEntry).toHaveBeenCalledWith({
      walletId: "w1",
      type: "REFUND",
      amount: 30,
      note: "Restitution",
    });
  });
});
