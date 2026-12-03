import { TransactionPrismaRepository } from "./transaction.prisma-repository";

describe("TransactionPrismaRepository", () => {
  const payment = { findMany: jest.fn() };
  const enrollment = { findMany: jest.fn() };
  const ledgerEntry = { findMany: jest.fn() };
  const repo = new TransactionPrismaRepository({ payment, enrollment, ledgerEntry } as never);
  beforeEach(() => jest.resetAllMocks());

  it("fusionne ventes en ligne et hors plateforme, la plus récente d'abord, filtrées par tenant", async () => {
    payment.findMany.mockResolvedValue([
      { id: "p1", status: "SUCCEEDED", providerReference: "ref1", currency: "XOF", amount: 1000, providerFee: 20, createdAt: new Date("2026-01-01"), enrollment: { course: { title: "A" } } },
      { id: "p2", status: "REFUNDED", providerReference: "ref2", currency: "XOF", amount: 500, providerFee: 10, createdAt: new Date("2026-01-03"), enrollment: null },
      { id: "p3", status: "SUCCEEDED", providerReference: "ref3", currency: "XOF", amount: 300, providerFee: 5, createdAt: new Date("2025-12-01"), enrollment: null },
    ]);
    enrollment.findMany.mockResolvedValue([
      { id: "e1", currency: "XOF", offlinePaymentReference: "REF", offlinePaymentAmount: 200, startedAt: new Date("2026-01-02"), updatedAt: new Date("2026-01-09"), course: { title: "B" } },
      { id: "e2", currency: "XOF", offlinePaymentReference: null, offlinePaymentAmount: null, startedAt: null, updatedAt: new Date("2025-11-01"), course: { title: "C" } },
    ]);
    ledgerEntry.findMany.mockImplementation(async ({ where }: { where: { sourceType: string } }) => {
      switch (where.sourceType) {
        case "SALE":
          return [{ sourceId: "p1", amount: 900 }, { sourceId: "p2", amount: 400 }];
        case "COMMISSION":
          return [{ sourceId: "p1", amount: 80 }];
        default:
          return [{ sourceId: "e1", amount: 20 }];
      }
    });

    const res = await repo.listForTenant("t1");

    expect(payment.findMany.mock.calls[0][0].where).toEqual({ tenantId: "t1", type: "COURSE_ENROLLMENT", status: { in: ["SUCCEEDED", "REFUNDED", "PARTIALLY_REFUNDED"] } });
    expect(enrollment.findMany.mock.calls[0][0].where).toEqual({ course: { tenantId: "t1" }, offlinePaymentAmount: { not: null } });
    for (const [arg] of ledgerEntry.findMany.mock.calls) expect(arg.where.tenantId).toBe("t1");
    expect(res.map((r) => r.id)).toEqual(["p2", "e1", "p1", "p3", "e2"]);

    expect(res.find((r) => r.id === "p1")).toEqual({
      id: "p1", channel: "ONLINE", status: "SUCCEEDED", courseTitle: "A", reference: "ref1", currency: "XOF",
      gross: 1000, commission: 80, fee: 20, net: 900, occurredAt: new Date("2026-01-01"),
    });
    // commission non isolée : brut - net - frais
    expect(res.find((r) => r.id === "p2")).toMatchObject({ courseTitle: "-", commission: 90, net: 400 });
    // pas d'écriture au grand livre : net inconnu
    expect(res.find((r) => r.id === "p3")).toMatchObject({ net: null, commission: null, fee: 5 });
    expect(res.find((r) => r.id === "e1")).toEqual({
      id: "e1", channel: "OFFLINE", status: null, courseTitle: "B", reference: "REF", currency: "XOF",
      gross: 200, fee: 0, commission: 20, net: 180, occurredAt: new Date("2026-01-02"),
    });
    expect(res.find((r) => r.id === "e2")).toMatchObject({ reference: "-", gross: 0, commission: 0, net: 0, occurredAt: new Date("2025-11-01") });
  });

  it("aucune vente : liste vide", async () => {
    payment.findMany.mockResolvedValue([]);
    enrollment.findMany.mockResolvedValue([]);
    ledgerEntry.findMany.mockResolvedValue([]);
    expect(await repo.listForTenant("t1")).toEqual([]);
  });
});
