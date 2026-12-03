import { Subscription } from "../domain/subscription.entity";

import { SubscriptionPrismaRepository } from "./subscription.prisma-repository";

const OPERATIONAL = { in: ["ACTIVE", "TRIALING", "GRACE_PERIOD"] };
const d = (s: string) => new Date(s);

const record = (over: Record<string, unknown> = {}) => ({
  id: "s1",
  tenantId: "t1",
  planPriceId: "pp1",
  status: "ACTIVE",
  autoRenew: true,
  startedAt: d("2025-01-01"),
  currentPeriodEnd: d("2025-02-01"),
  graceEndsAt: null,
  canceledAt: null,
  pendingPlanPriceId: null,
  pendingChangeAt: null,
  renewalForPeriodEnd: null,
  lastRenewalStatus: null,
  lastRenewalAt: null,
  lastRenewalPaymentId: null,
  lastRenewalCheckoutUrl: null,
  lastRenewalAmount: null,
  discountPercent: null,
  discountAmount: null,
  discountPeriodsRemaining: null,
  isComplimentary: false,
  ...over,
});

describe("SubscriptionPrismaRepository", () => {
  const subscription = {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  };
  const planPrice = { findUnique: jest.fn() };
  const repo = new SubscriptionPrismaRepository({ subscription, planPrice } as never);
  beforeEach(() => {
    Object.values(subscription).forEach((f) => f.mockReset());
    planPrice.findUnique.mockReset();
  });

  it("findById : domaine ou null", async () => {
    subscription.findUnique.mockResolvedValueOnce(record());
    const s = await repo.findById("s1");
    expect(subscription.findUnique).toHaveBeenCalledWith({ where: { id: "s1" } });
    expect(s?.toSnapshot()).toMatchObject({ id: "s1", tenantId: "t1", status: "ACTIVE", planPriceId: "pp1" });
    subscription.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("x")).toBeNull();
  });

  it("findLatestForTenant filtre par tenant, plus récent d'abord", async () => {
    subscription.findFirst.mockResolvedValueOnce(record());
    expect(await repo.findLatestForTenant("t1")).toBeInstanceOf(Subscription);
    expect(subscription.findFirst).toHaveBeenCalledWith({ where: { tenantId: "t1" }, orderBy: { createdAt: "desc" } });
    subscription.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findLatestForTenant("t1")).toBeNull();
  });

  it("findActiveForTenant ne retient que les statuts opérationnels", async () => {
    subscription.findFirst.mockResolvedValueOnce(record());
    await repo.findActiveForTenant("t1");
    expect(subscription.findFirst).toHaveBeenCalledWith({
      where: { tenantId: "t1", status: OPERATIONAL },
      orderBy: { createdAt: "desc" },
    });
    subscription.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findActiveForTenant("t1")).toBeNull();
  });

  it("findPlanPriceSelection mappe le prix et le plan, ou null", async () => {
    planPrice.findUnique.mockResolvedValueOnce({
      id: "pp1", isActive: true, amount: 1000, currency: "XOF", period: "MONTHLY", trialDays: 7,
      plan: { isPublic: true, isArchived: false, name: "Pro" },
    });
    expect(await repo.findPlanPriceSelection("pp1")).toEqual({
      id: "pp1", planIsPublic: true, planIsArchived: false, isActive: true, amount: 1000, currency: "XOF",
      period: "MONTHLY", trialDays: 7, planName: "Pro",
    });
    expect(planPrice.findUnique).toHaveBeenCalledWith({ where: { id: "pp1" }, include: { plan: true } });
    planPrice.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findPlanPriceSelection("zz")).toBeNull();
  });

  it("findLatestForTenantWithPlanDetails", async () => {
    subscription.findFirst.mockResolvedValueOnce({
      ...record({ discountPercent: 10, isComplimentary: true }),
      planPrice: { period: "YEARLY", currency: "XOF", amount: 9000, plan: { name: "Pro" } },
    });
    const res = await repo.findLatestForTenantWithPlanDetails("t1");
    expect(subscription.findFirst.mock.calls[0][0]).toMatchObject({
      where: { tenantId: "t1" },
      include: { planPrice: { include: { plan: true } } },
    });
    expect(res).toMatchObject({
      id: "s1", planName: "Pro", period: "YEARLY", amount: 9000, currency: "XOF", discountPercent: 10, isComplimentary: true,
      status: "ACTIVE", planPriceId: "pp1",
    });
    subscription.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findLatestForTenantWithPlanDetails("t1")).toBeNull();
  });

  it("create : démarre avec autoRenew=true", async () => {
    subscription.create.mockResolvedValue(record({ status: "TRIALING" }));
    const s = await repo.create({ tenantId: "t1", planPriceId: "pp1", status: "TRIALING" } as never);
    expect(subscription.create).toHaveBeenCalledWith({
      data: { tenantId: "t1", planPriceId: "pp1", status: "TRIALING", autoRenew: true },
    });
    expect(s.toSnapshot().status).toBe("TRIALING");
  });

  it("save : persiste le snapshot, champs optionnels normalisés en null", async () => {
    const entity = Subscription.fromPersistence(record() as never);
    await repo.save(entity);
    const arg = subscription.update.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "s1" });
    expect(arg.data).toMatchObject({
      planPriceId: "pp1", status: "ACTIVE", autoRenew: true, currentPeriodEnd: d("2025-02-01"),
      pendingPlanPriceId: null, lastRenewalStatus: null, discountPercent: null, isComplimentary: false,
    });
  });

  it("save : conserve les colonnes de renouvellement et remise renseignées", async () => {
    const entity = Subscription.fromPersistence(
      record({
        pendingPlanPriceId: "pp2", pendingChangeAt: d("2025-03-01"), renewalForPeriodEnd: d("2025-02-01"),
        lastRenewalStatus: "FAILED", lastRenewalAt: d("2025-02-02"), lastRenewalPaymentId: "pay1",
        lastRenewalCheckoutUrl: "http://pay", lastRenewalAmount: 500, discountPercent: 5, discountAmount: 100,
        discountPeriodsRemaining: 2, isComplimentary: true,
      }) as never,
    );
    await repo.save(entity);
    expect(subscription.update.mock.calls[0][0].data).toMatchObject({
      pendingPlanPriceId: "pp2", lastRenewalStatus: "FAILED", lastRenewalPaymentId: "pay1", lastRenewalAmount: 500,
      discountAmount: 100, discountPeriodsRemaining: 2, isComplimentary: true,
    });
  });

  describe("claimRenewalRequest", () => {
    const entity = () =>
      Subscription.fromPersistence(
        record({ renewalForPeriodEnd: d("2025-02-01"), lastRenewalStatus: "PENDING", lastRenewalAt: d("2025-02-01"), lastRenewalAmount: 10 }) as never,
      );
    const expected = { status: "ACTIVE", renewalForPeriodEnd: null, lastRenewalStatus: null, lastRenewalAt: null } as never;

    it("compare-and-set : la clause where reprend l'état attendu", async () => {
      subscription.updateMany.mockResolvedValue({ count: 1 });
      expect(await repo.claimRenewalRequest(entity(), expected)).toBe(true);
      const arg = subscription.updateMany.mock.calls[0][0];
      expect(arg.where).toEqual({
        id: "s1", status: "ACTIVE", renewalForPeriodEnd: null, lastRenewalStatus: null, lastRenewalAt: null,
      });
      expect(arg.data).toMatchObject({
        renewalForPeriodEnd: d("2025-02-01"), lastRenewalStatus: "PENDING", lastRenewalAmount: 10,
        lastRenewalPaymentId: null, lastRenewalCheckoutUrl: null,
      });
    });

    it("perdu la course : false", async () => {
      subscription.updateMany.mockResolvedValue({ count: 0 });
      expect(await repo.claimRenewalRequest(entity(), expected)).toBe(false);
    });
  });

  it("listRenewalCandidates", async () => {
    const now = d("2025-02-05");
    subscription.findMany.mockResolvedValue([record(), record({ id: "s2" })]);
    const res = await repo.listRenewalCandidates(now);
    expect(subscription.findMany).toHaveBeenCalledWith({
      where: {
        autoRenew: true,
        OR: [
          { status: "ACTIVE", currentPeriodEnd: { lte: now } },
          { status: "GRACE_PERIOD", lastRenewalStatus: "FAILED", graceEndsAt: { gte: now } },
        ],
      },
    });
    expect(res.map((s) => s.toSnapshot().id)).toEqual(["s1", "s2"]);
  });

  it("listNonRenewingEnded / listDueForRenewal / listGraceElapsed", async () => {
    const now = d("2025-02-05");
    subscription.findMany.mockResolvedValue([record()]);
    expect(await repo.listNonRenewingEnded(now)).toHaveLength(1);
    expect(subscription.findMany).toHaveBeenLastCalledWith({
      where: { status: "ACTIVE", autoRenew: false, currentPeriodEnd: { lt: now } },
    });
    expect(await repo.listDueForRenewal(now)).toHaveLength(1);
    expect(subscription.findMany).toHaveBeenLastCalledWith({
      where: { status: "ACTIVE", autoRenew: true, currentPeriodEnd: { lte: now } },
    });
    expect(await repo.listGraceElapsed(now)).toHaveLength(1);
    expect(subscription.findMany).toHaveBeenLastCalledWith({
      where: { status: "GRACE_PERIOD", graceEndsAt: { lt: now } },
    });
  });
});
