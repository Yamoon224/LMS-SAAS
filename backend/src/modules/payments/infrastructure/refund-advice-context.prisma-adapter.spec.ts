import { RefundAdviceContextPrismaAdapter } from "./refund-advice-context.prisma-adapter";

describe("RefundAdviceContextPrismaAdapter", () => {
  const payment = { findMany: jest.fn() };
  const refund = { findMany: jest.fn() };
  const adapter = new RefundAdviceContextPrismaAdapter({ payment, refund } as never);
  const now = new Date("2026-06-01T00:00:00Z");
  beforeEach(() => jest.resetAllMocks());

  it("lot vide : aucune requête", async () => {
    expect((await adapter.loadMany([], now)).size).toBe(0);
    expect(payment.findMany).not.toHaveBeenCalled();
  });

  it("calcule remboursé ailleurs et nombre de remboursements de l'apprenant sur 12 mois", async () => {
    payment.findMany.mockResolvedValue([
      { id: "p1", status: "SUCCEEDED", amount: 100 },
    ]);
    refund.findMany
      .mockResolvedValueOnce([
        { id: "r1", paymentId: "p1", amount: 30 },
        { id: "r2", paymentId: "p1", amount: 20 },
      ])
      .mockResolvedValueOnce([
        { payment: { enrollment: { userId: "u1" } } },
        { payment: { enrollment: { userId: "u1" } } },
        { payment: { enrollment: null } },
      ]);
    const res = await adapter.loadMany(
      [
        { id: "r1", paymentId: "p1", learnerUserId: "u1" },
        { id: "r3", paymentId: "p1", learnerUserId: null },
        { id: "rX", paymentId: "inconnu", learnerUserId: "u1" },
      ],
      now,
    );
    expect(res.get("r1")).toEqual({ paymentStatus: "SUCCEEDED", paymentAmount: 100, alreadyRefundedAmount: 20, learnerRefundsLast12Months: 1 });
    expect(res.get("r3")).toEqual({ paymentStatus: "SUCCEEDED", paymentAmount: 100, alreadyRefundedAmount: 50, learnerRefundsLast12Months: 0 });
    expect(res.has("rX")).toBe(false);
    const since = refund.findMany.mock.calls[1][0].where.requestedAt.gte as Date;
    expect(now.getTime() - since.getTime()).toBe(365 * 24 * 3600 * 1000);
  });

  it("sans apprenant identifié, la 3e requête n'est pas faite", async () => {
    payment.findMany.mockResolvedValue([{ id: "p1", status: "SUCCEEDED", amount: 10 }]);
    refund.findMany.mockResolvedValueOnce([]);
    const res = await adapter.loadMany([{ id: "r1", paymentId: "p1", learnerUserId: null }], now);
    expect(refund.findMany).toHaveBeenCalledTimes(1);
    expect(res.get("r1")?.learnerRefundsLast12Months).toBe(0);
  });
});
