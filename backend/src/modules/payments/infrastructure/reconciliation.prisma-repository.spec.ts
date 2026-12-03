import { ReconciliationPrismaRepository } from "./reconciliation.prisma-repository";

describe("ReconciliationPrismaRepository", () => {
  const payment = { findMany: jest.fn() };
  const repo = new ReconciliationPrismaRepository({ payment } as never);
  beforeEach(() => jest.resetAllMocks());

  it("listPendingCreatedBefore filtre PENDING avant la date limite et mappe le code fournisseur", async () => {
    const cutoff = new Date("2026-01-01");
    const createdAt = new Date("2025-12-01");
    payment.findMany.mockResolvedValue([
      { id: "p", tenantId: "t", providerReference: "r", method: "WAVE", amount: 5, currency: "XOF", createdAt, provider: { code: "PAYSTACK" } },
    ]);
    const res = await repo.listPendingCreatedBefore(cutoff, 20);
    const arg = payment.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ status: "PENDING", createdAt: { lte: cutoff } });
    expect(arg.take).toBe(20);
    expect(arg.orderBy).toEqual({ createdAt: "asc" });
    expect(res).toEqual([{ id: "p", tenantId: "t", providerCode: "PAYSTACK", providerReference: "r", method: "WAVE", amount: 5, currency: "XOF", createdAt }]);
  });

  it("listCollectedEnrollmentPaymentsSince ignore les paiements sans inscription", async () => {
    const since = new Date("2026-01-01");
    const createdAt = new Date();
    payment.findMany.mockResolvedValue([
      { id: "p1", tenantId: "t", amount: 5, currency: "XOF", createdAt, enrollment: { userId: "u", courseId: "c" } },
      { id: "p2", tenantId: "t", amount: 5, currency: "XOF", createdAt, enrollment: null },
    ]);
    const res = await repo.listCollectedEnrollmentPaymentsSince(since);
    expect(payment.findMany.mock.calls[0][0].where).toEqual({
      type: "COURSE_ENROLLMENT", status: "SUCCEEDED", createdAt: { gte: since }, enrollmentId: { not: null },
    });
    expect(res).toEqual([{ paymentId: "p1", tenantId: "t", amount: 5, currency: "XOF", userId: "u", courseId: "c", createdAt }]);
  });
});
