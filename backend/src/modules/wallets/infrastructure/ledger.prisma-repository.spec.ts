import { LedgerPrismaRepository } from "./ledger.prisma-repository";

describe("LedgerPrismaRepository", () => {
  const ledgerEntry = { createMany: jest.fn(), aggregate: jest.fn(), findFirst: jest.fn(), findMany: jest.fn() };
  const repo = new LedgerPrismaRepository({ ledgerEntry } as never);
  beforeEach(() => jest.resetAllMocks());

  it("record écrit une ligne par écriture avec tenant, devise, source et date de disponibilité", async () => {
    const availableAt = new Date("2026-02-01");
    await repo.record({
      tenantId: "t1", currency: "XOF", sourceId: "s1", availableAt,
      entries: [
        { account: "TENANT", direction: "CREDIT", amount: 90, sourceType: "SALE" },
        { account: "PLATFORM", direction: "CREDIT", amount: 10, sourceType: "COMMISSION" },
      ],
    } as never);
    expect(ledgerEntry.createMany).toHaveBeenCalledWith({
      data: [
        { tenantId: "t1", account: "TENANT", direction: "CREDIT", amount: 90, currency: "XOF", sourceType: "SALE", sourceId: "s1", availableAt },
        { tenantId: "t1", account: "PLATFORM", direction: "CREDIT", amount: 10, currency: "XOF", sourceType: "COMMISSION", sourceId: "s1", availableAt },
      ],
    });
  });

  it("getTenantBalance : sépare en attente / disponible / reversé, toujours filtré par tenant", async () => {
    const now = new Date("2026-03-01");
    // ordre des appels : pendingCredits, pendingDebits, availableCredits, availableDebits, payouts
    ledgerEntry.aggregate
      .mockResolvedValueOnce({ _sum: { amount: 100 } })
      .mockResolvedValueOnce({ _sum: { amount: 30 } })
      .mockResolvedValueOnce({ _sum: { amount: 500 } })
      .mockResolvedValueOnce({ _sum: { amount: 120 } })
      .mockResolvedValueOnce({ _sum: { amount: null } });
    const res = await repo.getTenantBalance("t1", now);
    expect(res).toEqual({ tenantId: "t1", currency: "XOF", pendingAmount: 70, availableAmount: 380, payoutsExecutedAmount: 0 });
    for (const [arg] of ledgerEntry.aggregate.mock.calls) {
      expect(arg.where).toMatchObject({ tenantId: "t1", account: "TENANT" });
    }
    const wheres = ledgerEntry.aggregate.mock.calls.map(([a]) => a.where);
    expect(wheres[0]).toMatchObject({ direction: "CREDIT", availableAt: { gt: now } });
    expect(wheres[3]).toMatchObject({ direction: "DEBIT", availableAt: { lte: now }, sourceType: { not: "PAYOUT" } });
    expect(wheres[4]).toMatchObject({ direction: "DEBIT", sourceType: "PAYOUT" });
  });

  it("getTenantBalance utilise l'heure courante par défaut", async () => {
    ledgerEntry.aggregate.mockResolvedValue({ _sum: { amount: 1 } });
    const res = await repo.getTenantBalance("t1");
    expect(res).toMatchObject({ pendingAmount: 0, availableAmount: 0, payoutsExecutedAmount: 1 });
    expect((ledgerEntry.aggregate.mock.calls[0][0].where.availableAt.gt as Date).getTime()).toBeLessThanOrEqual(Date.now());
  });

  it("getProviderNetPosition = débits - crédits sur la fenêtre [since, until[", async () => {
    const since = new Date("2026-01-01");
    const until = new Date("2026-02-01");
    ledgerEntry.aggregate.mockResolvedValueOnce({ _sum: { amount: 300 } }).mockResolvedValueOnce({ _sum: { amount: null } });
    expect(await repo.getProviderNetPosition("PROVIDER", since, until)).toBe(300);
    expect(ledgerEntry.aggregate.mock.calls[0][0].where).toEqual({ account: "PROVIDER", direction: "DEBIT", createdAt: { gte: since, lt: until } });
    expect(ledgerEntry.aggregate.mock.calls[1][0].where.direction).toBe("CREDIT");
    ledgerEntry.aggregate.mockResolvedValueOnce({ _sum: { amount: null } }).mockResolvedValueOnce({ _sum: { amount: 40 } });
    expect(await repo.getProviderNetPosition("PROVIDER", since, until)).toBe(-40);
  });

  it("getTenantNetForSale : montant ou null", async () => {
    ledgerEntry.findFirst.mockResolvedValueOnce({ amount: 90 });
    expect(await repo.getTenantNetForSale("s1")).toBe(90);
    expect(ledgerEntry.findFirst).toHaveBeenCalledWith({ where: { account: "TENANT", direction: "CREDIT", sourceType: "SALE", sourceId: "s1" } });
    ledgerEntry.findFirst.mockResolvedValueOnce(null);
    expect(await repo.getTenantNetForSale("s2")).toBeNull();
  });

  it("listBreakdownRows : filtre par tenant, types de source et bornes de date", async () => {
    const from = new Date("2026-01-01");
    const to = new Date("2026-02-01");
    ledgerEntry.findMany.mockResolvedValue([{ sourceId: "s" }]);
    expect(await repo.listBreakdownRows("t1", from, to)).toEqual([{ sourceId: "s" }]);
    const arg = ledgerEntry.findMany.mock.calls[0][0];
    expect(arg.where.tenantId).toBe("t1");
    expect(arg.where.sourceType.in).toEqual(["SALE", "COMMISSION", "FEE", "REFUND", "OFFLINE_COMMISSION"]);
    expect(arg.where.availableAt).toEqual({ gt: from, lte: to });
    await repo.listBreakdownRows("t1", null, to);
    expect(ledgerEntry.findMany.mock.calls[1][0].where.availableAt).toEqual({ lte: to });
  });
});
