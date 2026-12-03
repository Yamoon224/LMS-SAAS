import { PayoutPrismaRepository } from "./payout.prisma-repository";

const rec = (over: Record<string, unknown> = {}) => ({
  id: "p1", tenantId: "t1", amount: 1000, currency: "XOF", status: "REQUESTED",
  destination: { type: "BANK", accountName: "Acme", accountNumber: "123456" },
  validatedByUserId: null, approvedByUserId: null, proofUrl: null, rejectionReason: null,
  requestedAt: new Date("2026-01-01"), executedAt: null, ...over,
});

describe("PayoutPrismaRepository", () => {
  const payout = { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn(), count: jest.fn() };
  const repo = new PayoutPrismaRepository({ payout } as never);
  beforeEach(() => jest.resetAllMocks());

  it("findById mappe vers l'entité ou renvoie null", async () => {
    payout.findUnique.mockResolvedValueOnce(rec());
    const found = await repo.findById("p1");
    expect(payout.findUnique).toHaveBeenCalledWith({ where: { id: "p1" } });
    expect(found).toMatchObject({ id: "p1", tenantId: "t1", amount: 1000, status: "REQUESTED" });
    expect(found?.destination.accountNumber).toBe("123456");
    payout.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("zz")).toBeNull();
  });

  it("create persiste la destination", async () => {
    payout.create.mockResolvedValue(rec());
    const destination = { type: "BANK", accountName: "Acme", accountNumber: "123456" };
    const created = await repo.create({ tenantId: "t1", amount: 1000, currency: "XOF", destination } as never);
    expect(payout.create).toHaveBeenCalledWith({ data: { tenantId: "t1", amount: 1000, currency: "XOF", destination } });
    expect(created.id).toBe("p1");
  });

  it("save écrit l'instantané (executedAt null => undefined, donc non écrasé)", async () => {
    const entity = { toSnapshot: () => ({ id: "p1", status: "VALIDATED", validatedByUserId: "u1", approvedByUserId: null, proofUrl: null, rejectionReason: null, executedAt: null }) };
    await repo.save(entity as never);
    expect(payout.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { status: "VALIDATED", validatedByUserId: "u1", approvedByUserId: null, proofUrl: null, rejectionReason: null, executedAt: undefined },
    });
    const executedAt = new Date();
    await repo.save({ toSnapshot: () => ({ id: "p1", status: "EXECUTED", validatedByUserId: "u1", approvedByUserId: "u2", proofUrl: "x", rejectionReason: null, executedAt }) } as never);
    expect(payout.update.mock.calls[1][0].data.executedAt).toBe(executedAt);
  });

  it("listByStatus et listByTenant", async () => {
    payout.findMany.mockResolvedValue([rec()]);
    expect(await repo.listByStatus("APPROVED")).toHaveLength(1);
    expect(payout.findMany).toHaveBeenLastCalledWith({ where: { status: "APPROVED" } });
    expect(await repo.listByTenant("t1")).toHaveLength(1);
    expect(payout.findMany).toHaveBeenLastCalledWith({ where: { tenantId: "t1" }, orderBy: { requestedAt: "desc" } });
  });

  it("hasOpenPayout compte les reversements non terminés du tenant", async () => {
    payout.count.mockResolvedValueOnce(2).mockResolvedValueOnce(0);
    expect(await repo.hasOpenPayout("t1")).toBe(true);
    expect(await repo.hasOpenPayout("t1")).toBe(false);
    expect(payout.count).toHaveBeenCalledWith({ where: { tenantId: "t1", status: { in: ["REQUESTED", "VALIDATED", "APPROVED"] } } });
  });
});
