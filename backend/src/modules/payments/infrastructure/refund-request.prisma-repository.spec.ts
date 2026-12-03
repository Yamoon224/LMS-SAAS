import { RefundRequestPrismaRepository } from "./refund-request.prisma-repository";

const record = (over: Record<string, unknown> = {}) => ({
  id: "r1", paymentId: "p1", tenantId: "t1", amount: 100, reason: "why", decisionNote: null, status: "REQUESTED",
  requestedAt: new Date("2026-01-02"), resolvedAt: null, eligibility: null, autoAccepted: false,
  payment: {
    currency: "XOF", createdAt: new Date("2026-01-01"), enrollmentId: "e1",
    enrollment: { userId: "u1", course: { title: "Cours" }, user: { firstName: "A", lastName: "B", email: "a@b.c" } },
  },
  ...over,
});

describe("RefundRequestPrismaRepository", () => {
  const payment = { findFirst: jest.fn() };
  const refund = { count: jest.fn(), create: jest.fn(), findUnique: jest.fn(), update: jest.fn(), findMany: jest.fn() };
  const repo = new RefundRequestPrismaRepository({ payment, refund } as never);
  beforeEach(() => jest.resetAllMocks());

  it("findRefundablePayment exige paiement réussi de l'apprenant", async () => {
    payment.findFirst.mockResolvedValueOnce({ id: "p1", tenantId: "t1", amount: 5, currency: "XOF" });
    expect(await repo.findRefundablePayment("u1", "e1")).toEqual({ paymentId: "p1", tenantId: "t1", amount: 5, currency: "XOF" });
    expect(payment.findFirst.mock.calls[0][0].where).toEqual({
      type: "COURSE_ENROLLMENT", status: "SUCCEEDED", enrollmentId: "e1", enrollment: { userId: "u1" },
    });
    payment.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findRefundablePayment("u2", "e1")).toBeNull();
  });

  it("hasActiveRequest ignore les demandes refusées", async () => {
    refund.count.mockResolvedValueOnce(1).mockResolvedValueOnce(0);
    expect(await repo.hasActiveRequest("p1")).toBe(true);
    expect(await repo.hasActiveRequest("p1")).toBe(false);
    expect(refund.count).toHaveBeenCalledWith({ where: { paymentId: "p1", status: { not: "REJECTED" } } });
  });

  it("create enregistre avec le tenant du paiement et mappe", async () => {
    refund.create.mockResolvedValue(record());
    const res = await repo.create({ payment: { paymentId: "p1", tenantId: "t1", amount: 100, currency: "XOF" }, reason: "why" });
    expect(refund.create.mock.calls[0][0].data).toEqual({ tenantId: "t1", paymentId: "p1", amount: 100, reason: "why" });
    expect(res).toMatchObject({
      id: "r1", currency: "XOF", learnerName: "A B", learnerEmail: "a@b.c", courseTitle: "Cours",
      learnerUserId: "u1", eligibility: null, autoAccepted: false,
    });
  });

  it("mapping tolère l'absence d'inscription", async () => {
    refund.findUnique.mockResolvedValueOnce(record({ eligibility: { ok: true }, payment: { currency: "XOF", createdAt: new Date(), enrollmentId: null, enrollment: null } }));
    const res = await repo.findById("r1");
    expect(refund.findUnique.mock.calls[0][0].where).toEqual({ id: "r1" });
    expect(res).toMatchObject({ learnerName: "-", learnerEmail: "-", courseTitle: "-", learnerUserId: null, eligibility: { ok: true } });
    refund.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("zz")).toBeNull();
  });

  it("save n'écrase que les champs fournis", async () => {
    const resolvedAt = new Date();
    await repo.save({ id: "r1", status: "REJECTED", decisionNote: "n", resolvedAt });
    expect(refund.update).toHaveBeenLastCalledWith({ where: { id: "r1" }, data: { status: "REJECTED", decisionNote: "n", resolvedAt } });
    await repo.save({ id: "r1", status: "ACCEPTED", decisionNote: null, resolvedAt: null, amount: 40, eligibility: { ok: true } as never, autoAccepted: true });
    expect(refund.update).toHaveBeenLastCalledWith({
      where: { id: "r1" },
      data: { status: "ACCEPTED", decisionNote: null, resolvedAt: null, amount: 40, eligibility: { ok: true }, autoAccepted: true },
    });
  });

  it("listForTenant filtre par tenant", async () => {
    refund.findMany.mockResolvedValue([record()]);
    expect(await repo.listForTenant("t1")).toHaveLength(1);
    expect(refund.findMany.mock.calls[0][0]).toMatchObject({ where: { tenantId: "t1" }, orderBy: { requestedAt: "desc" } });
  });

  it("listForLearner filtre par apprenant", async () => {
    refund.findMany.mockResolvedValue([record()]);
    await repo.listForLearner("u1");
    expect(refund.findMany.mock.calls[0][0].where).toEqual({ payment: { enrollment: { userId: "u1" } } });
  });

  it("listByStatus", async () => {
    refund.findMany.mockResolvedValue([record()]);
    await repo.listByStatus("ACCEPTED");
    expect(refund.findMany.mock.calls[0][0].where).toEqual({ status: "ACCEPTED" });
  });
});
