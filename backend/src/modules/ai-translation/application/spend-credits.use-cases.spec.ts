import { CreditWallet } from "../domain/credit-wallet.entity";
import type {
  CreateLedgerEntryData,
  CreditWalletRepositoryPort,
} from "../domain/credit-wallet.repository.port";
import { InsufficientCreditsError } from "../domain/insufficient-credits.error";

import { RefundCreditsUseCase, SpendCreditsUseCase } from "./spend-credits.use-cases";

/**
 * Faux portefeuille en mémoire dont débit et crédit sont atomiques (comme l'UPDATE conditionnel Prisma) mais dont
 * les lectures sont asynchrones : les appels simultanés s'entrecroisent réellement.
 */
class MemoryWallets implements CreditWalletRepositoryPort {
  balance: number;
  readonly ledger: CreateLedgerEntryData[] = [];
  created = 0;
  private exists: boolean;

  constructor(balance: number, exists = true) {
    this.balance = balance;
    this.exists = exists;
  }

  async findByTenantId(): Promise<CreditWallet | null> {
    await Promise.resolve();
    return this.exists
      ? CreditWallet.fromPersistence({ id: "w1", tenantId: "t1", balance: this.balance })
      : null;
  }

  async createForTenant(): Promise<CreditWallet> {
    await Promise.resolve();
    this.created += 1;
    this.exists = true;
    return CreditWallet.fromPersistence({ id: "w1", tenantId: "t1", balance: this.balance });
  }

  async save(): Promise<void> {
    throw new Error("save() ne doit plus servir au débit : écriture absolue du solde");
  }

  async debitIfSufficient(
    _walletId: string,
    amount: number,
    ledger: CreateLedgerEntryData,
  ): Promise<boolean> {
    await Promise.resolve();
    if (this.balance < amount) return false;
    this.balance -= amount;
    this.ledger.push(ledger);
    return true;
  }

  async creditAtomically(
    _walletId: string,
    amount: number,
    ledger: CreateLedgerEntryData,
  ): Promise<void> {
    await Promise.resolve();
    this.balance += amount;
    this.ledger.push(ledger);
  }

  async recordLedgerEntry(): Promise<void> {
    throw new Error("non utilisé");
  }

  async listLedgerForTenant() {
    return [];
  }
}

describe("SpendCreditsUseCase", () => {
  it("débite le solde et trace une ligne négative avec la note", async () => {
    const wallets = new MemoryWallets(100);
    await new SpendCreditsUseCase(wallets).execute("t1", 30, "Génération IA : quiz");
    expect(wallets.balance).toBe(70);
    expect(wallets.ledger).toEqual([
      { walletId: "w1", type: "DEBIT", amount: -30, note: "Génération IA : quiz" },
    ]);
  });

  it("refuse un solde insuffisant sans rien écrire", async () => {
    const wallets = new MemoryWallets(10);
    await expect(new SpendCreditsUseCase(wallets).execute("t1", 30, "n")).rejects.toBeInstanceOf(
      InsufficientCreditsError,
    );
    expect(wallets.balance).toBe(10);
    expect(wallets.ledger).toHaveLength(0);
  });

  it("annonce le solde réel dans le message de refus", async () => {
    const wallets = new MemoryWallets(10);
    await expect(new SpendCreditsUseCase(wallets).execute("t1", 30, "n")).rejects.toThrow(
      "10 disponible(s), 30 requis",
    );
  });

  it("ignore un montant nul ou invalide", async () => {
    const wallets = new MemoryWallets(10);
    await new SpendCreditsUseCase(wallets).execute("t1", 0, "n");
    await new SpendCreditsUseCase(wallets).execute("t1", -5, "n");
    await new SpendCreditsUseCase(wallets).execute("t1", 1.5, "n");
    expect(wallets.balance).toBe(10);
    expect(wallets.ledger).toHaveLength(0);
  });

  it("concurrence : 5 débits de 30 sur 100 crédits, trois passent et deux sont refusés", async () => {
    const wallets = new MemoryWallets(100);
    const spend = new SpendCreditsUseCase(wallets);
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, (_, index) => spend.execute("t1", 30, `génération ${index}`)),
    );
    const refused = results.filter(
      (result) => result.status === "rejected" && result.reason instanceof InsufficientCreditsError,
    );
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(3);
    expect(refused).toHaveLength(2);
    expect(wallets.balance).toBe(10);
    expect(wallets.ledger).toHaveLength(3);
  });

  it("crée le portefeuille manquant au premier débit", async () => {
    const wallets = new MemoryWallets(0, false);
    await expect(new SpendCreditsUseCase(wallets).execute("t1", 5, "n")).rejects.toBeInstanceOf(
      InsufficientCreditsError,
    );
    expect(wallets.created).toBe(1);
  });
});

describe("RefundCreditsUseCase", () => {
  it("recrédite et trace une ligne REFUND positive", async () => {
    const wallets = new MemoryWallets(5);
    await new RefundCreditsUseCase(wallets).execute("t1", 30, "Restitution");
    expect(wallets.balance).toBe(35);
    expect(wallets.ledger).toEqual([
      { walletId: "w1", type: "REFUND", amount: 30, note: "Restitution" },
    ]);
  });

  it("des restitutions simultanées s'additionnent toutes", async () => {
    const wallets = new MemoryWallets(0);
    const refund = new RefundCreditsUseCase(wallets);
    await Promise.all([refund.execute("t1", 10, "a"), refund.execute("t1", 20, "b")]);
    expect(wallets.balance).toBe(30);
  });
});
