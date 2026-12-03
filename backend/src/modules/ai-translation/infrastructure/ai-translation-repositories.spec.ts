import { CreditWalletPrismaRepository } from "./credit-wallet.prisma-repository";
import { TranslationJobPrismaRepository } from "./translation-job.prisma-repository";

const now = new Date("2026-02-03T00:00:00Z");

describe("TranslationJobPrismaRepository", () => {
  const record = {
    id: "j1",
    tenantId: "t1",
    courseId: "c1",
    targetLocale: "en",
    wordCount: 100,
    estimatedCredits: 5,
    debitedCredits: 0,
    status: "ESTIMATED",
    errorMessage: null,
    createdAt: now,
    completedAt: null,
  };
  const d = { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() };
  const repo = new TranslationJobPrismaRepository({ translationJob: d } as never);

  beforeEach(() => jest.resetAllMocks());

  it("findById maps or returns null", async () => {
    d.findUnique.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    const job = await repo.findById("j1");
    expect(d.findUnique).toHaveBeenCalledWith({ where: { id: "j1" } });
    expect(job?.toSnapshot()).toMatchObject({ id: "j1", tenantId: "t1", wordCount: 100, targetLocale: "en" });
    await expect(repo.findById("zz")).resolves.toBeNull();
  });

  it("listByCourse and listByTenant order newest first", async () => {
    d.findMany.mockResolvedValue([record]);
    expect(await repo.listByCourse("c1")).toHaveLength(1);
    expect(d.findMany).toHaveBeenLastCalledWith({ where: { courseId: "c1" }, orderBy: { createdAt: "desc" } });
    expect(await repo.listByTenant("t1")).toHaveLength(1);
    expect(d.findMany).toHaveBeenLastCalledWith({ where: { tenantId: "t1" }, orderBy: { createdAt: "desc" } });
  });

  it("create starts in ESTIMATED status", async () => {
    d.create.mockResolvedValue(record);
    const job = await repo.create({
      tenantId: "t1",
      courseId: "c1",
      targetLocale: "en",
      wordCount: 100,
      estimatedCredits: 5,
    });
    expect(d.create).toHaveBeenCalledWith({
      data: {
        tenantId: "t1",
        courseId: "c1",
        targetLocale: "en",
        wordCount: 100,
        estimatedCredits: 5,
        status: "ESTIMATED",
      },
    });
    expect(job.id).toBe("j1");
  });

  it("save writes the mutable fields", async () => {
    d.findUnique.mockResolvedValue(record);
    const job = (await repo.findById("j1"))!;
    await repo.save(job);
    expect(d.update).toHaveBeenCalledWith({
      where: { id: "j1" },
      data: { status: "ESTIMATED", debitedCredits: 0, errorMessage: null, completedAt: null },
    });
  });
});

describe("CreditWalletPrismaRepository", () => {
  const wallet = { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn() };
  const ledger = { create: jest.fn(), findMany: jest.fn() };
  const tx = { creditWallet: wallet, creditLedgerEntry: ledger };
  const prisma = {
    creditWallet: wallet,
    creditLedgerEntry: ledger,
    $transaction: jest.fn(),
  };
  const repo = new CreditWalletPrismaRepository(prisma as never);
  const record = { id: "w1", tenantId: "t1", balance: 10 };
  const entry = {
    walletId: "w1",
    type: "DEBIT",
    amount: 4,
    translationJobId: "j1",
    creditPackId: undefined,
    note: "n",
  };
  const entryData = { ...entry };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("findByTenantId maps or returns null", async () => {
    wallet.findUnique.mockResolvedValueOnce(record).mockResolvedValueOnce(null);
    const found = await repo.findByTenantId("t1");
    expect(wallet.findUnique).toHaveBeenCalledWith({ where: { tenantId: "t1" } });
    expect(found?.toSnapshot()).toMatchObject({ id: "w1", tenantId: "t1", balance: 10 });
    await expect(repo.findByTenantId("t2")).resolves.toBeNull();
  });

  it("createForTenant starts at zero", async () => {
    wallet.create.mockResolvedValue({ ...record, balance: 0 });
    const created = await repo.createForTenant("t1");
    expect(wallet.create).toHaveBeenCalledWith({ data: { tenantId: "t1", balance: 0 } });
    expect(created.toSnapshot().balance).toBe(0);
  });

  it("save persists the balance", async () => {
    wallet.findUnique.mockResolvedValue(record);
    const w = (await repo.findByTenantId("t1"))!;
    await repo.save(w);
    expect(wallet.update).toHaveBeenCalledWith({ where: { id: "w1" }, data: { balance: 10 } });
  });

  it("recordLedgerEntry writes the whitelisted ledger fields", async () => {
    await repo.recordLedgerEntry({ ...entryData, extra: "x" } as never);
    expect(ledger.create).toHaveBeenCalledWith({ data: entryData });
  });

  it("debitIfSufficient debits conditionally and records the ledger in one transaction", async () => {
    prisma.$transaction.mockImplementation((cb: (t: unknown) => unknown) => cb(tx));
    wallet.updateMany.mockResolvedValue({ count: 1 });
    await expect(repo.debitIfSufficient("w1", 4, entryData as never)).resolves.toBe(true);
    expect(wallet.updateMany).toHaveBeenCalledWith({
      where: { id: "w1", balance: { gte: 4 } },
      data: { balance: { decrement: 4 } },
    });
    expect(ledger.create).toHaveBeenCalledWith({ data: entryData });
  });

  it("debitIfSufficient returns false and writes no ledger when the balance is insufficient", async () => {
    prisma.$transaction.mockImplementation((cb: (t: unknown) => unknown) => cb(tx));
    wallet.updateMany.mockResolvedValue({ count: 0 });
    await expect(repo.debitIfSufficient("w1", 400, entryData as never)).resolves.toBe(false);
    expect(ledger.create).not.toHaveBeenCalled();
  });

  it("creditAtomically increments the balance and records the ledger together", async () => {
    wallet.update.mockReturnValue("op1");
    ledger.create.mockReturnValue("op2");
    prisma.$transaction.mockResolvedValue([]);
    await repo.creditAtomically("w1", 7, entryData as never);
    expect(wallet.update).toHaveBeenCalledWith({ where: { id: "w1" }, data: { balance: { increment: 7 } } });
    expect(prisma.$transaction).toHaveBeenCalledWith(["op1", "op2"]);
  });

  it("listLedgerForTenant filters on the wallet tenant and maps entries", async () => {
    ledger.findMany.mockResolvedValue([{ id: "l1", type: "DEBIT", amount: 4, note: "n", createdAt: now, walletId: "w1" }]);
    const result = await repo.listLedgerForTenant("t1");
    expect(ledger.findMany).toHaveBeenCalledWith({ where: { wallet: { tenantId: "t1" } }, orderBy: { createdAt: "desc" } });
    expect(result).toEqual([{ id: "l1", type: "DEBIT", amount: 4, note: "n", createdAt: now }]);
  });
});
