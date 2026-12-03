import { PurchaseHistoryPrismaRepository } from "./purchase-history.prisma-repository";

describe("PurchaseHistoryPrismaRepository", () => {
  const payment = { findMany: jest.fn() };
  const enrollment = { findMany: jest.fn() };
  const repo = new PurchaseHistoryPrismaRepository({ payment, enrollment } as never);
  beforeEach(() => jest.resetAllMocks());

  it("fusionne achats en ligne et hors plateforme, le plus récent d'abord, filtrés par userId", async () => {
    payment.findMany.mockResolvedValue([
      {
        id: "p1", enrollmentId: "e1", amount: 100, currency: "XOF", method: "WAVE", status: "SUCCEEDED",
        createdAt: new Date("2026-01-01"), enrollment: { course: { title: "A" } }, refunds: [{ status: "REQUESTED" }],
      },
      { id: "p2", enrollmentId: null, amount: 1, currency: "XOF", method: "WAVE", status: "SUCCEEDED", createdAt: new Date(), enrollment: null, refunds: [] },
      {
        id: "p3", enrollmentId: "e3", amount: 5, currency: "XOF", method: "CARD", status: "SUCCEEDED",
        createdAt: new Date("2026-01-02"), enrollment: null, refunds: [],
      },
    ]);
    enrollment.findMany.mockResolvedValue([
      { id: "e2", currency: "XOF", offlinePaymentAmount: 50, startedAt: new Date("2026-03-01"), updatedAt: new Date("2026-04-01"), course: { title: "B" } },
      { id: "e4", currency: "XOF", offlinePaymentAmount: null, startedAt: null, updatedAt: new Date("2025-01-01"), course: { title: "C" } },
    ]);

    const res = await repo.listForLearner("u1");

    expect(payment.findMany.mock.calls[0][0].where).toEqual({ type: "COURSE_ENROLLMENT", enrollment: { userId: "u1" } });
    expect(enrollment.findMany.mock.calls[0][0].where).toEqual({ userId: "u1", offlinePaymentAmount: { not: null } });
    expect(res.map((r) => r.id)).toEqual(["e2", "p3", "p1", "e4"]);
    const online = res.find((r) => r.id === "p1");
    expect(online).toMatchObject({ kind: "ONLINE", courseTitle: "A", refundStatus: "REQUESTED" });
    expect(res.find((r) => r.id === "p3")).toMatchObject({ courseTitle: "-", refundStatus: null });
    expect(res.find((r) => r.id === "e2")).toMatchObject({ kind: "OFFLINE", method: null, status: null, amount: 50, purchasedAt: new Date("2026-03-01") });
    expect(res.find((r) => r.id === "e4")).toMatchObject({ amount: 0, purchasedAt: new Date("2025-01-01") });
  });
});
