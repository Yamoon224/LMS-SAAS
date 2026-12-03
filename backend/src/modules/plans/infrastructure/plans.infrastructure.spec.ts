import { CommissionRulePrismaRepository } from "./commission-rule.prisma-repository";
import { CreditPackPrismaRepository } from "./credit-pack.prisma-repository";
import { PlanFeaturePrismaRepository } from "./plan-feature.prisma-repository";
import { PlanQuotaPrismaRepository } from "./plan-quota.prisma-repository";
import { PlanPrismaRepository } from "./plan.prisma-repository";

const ACTIVE = { in: ["ACTIVE", "TRIALING", "GRACE_PERIOD"] };
const dec = (n: number) => ({ toString: () => String(n), valueOf: () => n, [Symbol.toPrimitive]: () => n });

describe("PlanPrismaRepository", () => {
  const plan = {
    findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn(),
  };
  const tx = {
    planPrice: { updateMany: jest.fn(), findFirst: jest.fn(), create: jest.fn() },
  };
  const prisma = { plan, $transaction: jest.fn(async (cb: (t: typeof tx) => unknown) => cb(tx)) };
  const repo = new PlanPrismaRepository(prisma as never);
  const record = {
    id: "p1", name: "Pro", description: "d", isPublic: true, isArchived: false,
    quotas: { maxCourses: 5 }, features: { ai: true }, commissionRatePercent: dec(12.5),
    prices: [{ id: "pp", period: "MONTHLY", currency: "XOF", amount: 1000, trialDays: 7, version: 2, isActive: true }],
  };
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("findById mappe (Decimal -> number) ou renvoie null", async () => {
    plan.findUnique.mockResolvedValueOnce(record);
    const res = await repo.findById("p1");
    expect(plan.findUnique).toHaveBeenCalledWith({ where: { id: "p1" }, include: { prices: true } });
    expect(res?.commissionRatePercent).toBe(12.5);
    expect(res?.prices[0]).toMatchObject({ id: "pp", amount: 1000, version: 2 });
    plan.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("x")).toBeNull();
  });

  it("commission nulle conservée null", async () => {
    plan.findUnique.mockResolvedValueOnce({ ...record, commissionRatePercent: null });
    expect((await repo.findById("p1"))?.commissionRatePercent).toBeNull();
  });

  it("listPublic ne renvoie que publics non archivés avec prix actifs", async () => {
    plan.findMany.mockResolvedValue([record]);
    await repo.listPublic();
    expect(plan.findMany).toHaveBeenCalledWith({
      where: { isPublic: true, isArchived: false },
      include: { prices: { where: { isActive: true } } },
      orderBy: { createdAt: "asc" },
    });
  });

  it("listAll", async () => {
    plan.findMany.mockResolvedValue([record, record]);
    expect(await repo.listAll()).toHaveLength(2);
    expect(plan.findMany).toHaveBeenCalledWith({ include: { prices: true }, orderBy: { createdAt: "asc" } });
  });

  it("create", async () => {
    plan.create.mockResolvedValue(record);
    const res = await repo.create({
      name: "Pro", description: "d", isPublic: true, quotas: { maxCourses: 5 }, features: { ai: true }, commissionRatePercent: 12.5,
    } as never);
    expect(plan.create).toHaveBeenCalledWith({
      data: { name: "Pro", description: "d", isPublic: true, quotas: { maxCourses: 5 }, features: { ai: true }, commissionRatePercent: 12.5 },
      include: { prices: true },
    });
    expect(res.id).toBe("p1");
  });

  it("archive / unarchive", async () => {
    await repo.archive("p1");
    expect(plan.update).toHaveBeenLastCalledWith({ where: { id: "p1" }, data: { isArchived: true } });
    await repo.unarchive("p1");
    expect(plan.update).toHaveBeenLastCalledWith({ where: { id: "p1" }, data: { isArchived: false } });
  });

  it("update : seuls les champs définis sont envoyés", async () => {
    await repo.update("p1", { name: "N", quotas: { maxCourses: 1 } } as never);
    expect(plan.update).toHaveBeenLastCalledWith({ where: { id: "p1" }, data: { name: "N", quotas: { maxCourses: 1 } } });
    await repo.update("p1", { description: "D", features: { ai: false } } as never);
    expect(plan.update).toHaveBeenLastCalledWith({ where: { id: "p1" }, data: { description: "D", features: { ai: false } } });
    await repo.update("p1", {});
    expect(plan.update).toHaveBeenLastCalledWith({ where: { id: "p1" }, data: {} });
  });

  it("addPriceVersion : désactive l'actif, incrémente la version, en transaction", async () => {
    tx.planPrice.findFirst.mockResolvedValue({ version: 3 });
    await repo.addPriceVersion({ planId: "p1", period: "MONTHLY", currency: "XOF", amount: 2000, trialDays: 0 } as never);
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(tx.planPrice.updateMany).toHaveBeenCalledWith({
      where: { planId: "p1", period: "MONTHLY", isActive: true },
      data: { isActive: false },
    });
    expect(tx.planPrice.create).toHaveBeenCalledWith({
      data: { planId: "p1", period: "MONTHLY", currency: "XOF", amount: 2000, trialDays: 0, version: 4, isActive: true },
    });
  });

  it("addPriceVersion : première version = 1", async () => {
    tx.planPrice.findFirst.mockResolvedValue(null);
    await repo.addPriceVersion({ planId: "p1", period: "YEARLY", currency: "XOF", amount: 1, trialDays: 0 } as never);
    expect(tx.planPrice.create.mock.calls[0][0].data.version).toBe(1);
  });
});

describe("CreditPackPrismaRepository", () => {
  const creditPack = { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() };
  const repo = new CreditPackPrismaRepository({ creditPack } as never);
  const rec = { id: "k", name: "K", creditsAmount: 100, price: 5, currency: "XOF", isArchived: false, extra: 1 };
  const mapped = { id: "k", name: "K", creditsAmount: 100, price: 5, currency: "XOF", isArchived: false };
  beforeEach(() => jest.clearAllMocks());

  it("findById", async () => {
    creditPack.findUnique.mockResolvedValueOnce(rec);
    expect(await repo.findById("k")).toEqual(mapped);
    creditPack.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("z")).toBeNull();
  });

  it("listActive exclut les archivés, trié par crédits", async () => {
    creditPack.findMany.mockResolvedValue([rec]);
    expect(await repo.listActive()).toEqual([mapped]);
    expect(creditPack.findMany).toHaveBeenCalledWith({ where: { isArchived: false }, orderBy: { creditsAmount: "asc" } });
  });

  it("listAll / create / archive", async () => {
    creditPack.findMany.mockResolvedValue([rec]);
    expect(await repo.listAll()).toEqual([mapped]);
    expect(creditPack.findMany).toHaveBeenLastCalledWith({ orderBy: { creditsAmount: "asc" } });
    creditPack.create.mockResolvedValue(rec);
    const data = { name: "K", creditsAmount: 100, price: 5, currency: "XOF" };
    expect(await repo.create(data as never)).toEqual(mapped);
    expect(creditPack.create).toHaveBeenCalledWith({ data });
    await repo.archive("k");
    expect(creditPack.update).toHaveBeenCalledWith({ where: { id: "k" }, data: { isArchived: true } });
  });
});

describe("PlanFeaturePrismaRepository", () => {
  const subscription = { findFirst: jest.fn() };
  const repo = new PlanFeaturePrismaRepository({ subscription } as never);

  it("filtre par tenant et statuts actifs, renvoie les features du plan", async () => {
    subscription.findFirst.mockResolvedValue({ planPrice: { plan: { features: { ai: true } } } });
    expect(await repo.getFeaturesForTenant("t1")).toEqual({ ai: true });
    expect(subscription.findFirst).toHaveBeenCalledWith({
      where: { tenantId: "t1", status: ACTIVE },
      include: { planPrice: { include: { plan: true } } },
      orderBy: { createdAt: "desc" },
    });
  });

  it("sans abonnement : null", async () => {
    subscription.findFirst.mockResolvedValue(null);
    expect(await repo.getFeaturesForTenant("t1")).toBeNull();
  });
});

describe("PlanQuotaPrismaRepository", () => {
  const prisma = {
    subscription: { findFirst: jest.fn() },
    course: { count: jest.fn() },
    enrollment: { count: jest.fn() },
    user: { count: jest.fn() },
    mediaAsset: { aggregate: jest.fn() },
    liveSession: { count: jest.fn() },
  };
  const repo = new PlanQuotaPrismaRepository(prisma as never);
  beforeEach(() => jest.clearAllMocks());

  describe("getQuotaLimit", () => {
    it("sans abonnement valide : 0", async () => {
      prisma.subscription.findFirst.mockResolvedValue(null);
      expect(await repo.getQuotaLimit("t1", "maxCourses")).toBe(0);
      expect(prisma.subscription.findFirst.mock.calls[0][0].where).toEqual({ tenantId: "t1", status: ACTIVE });
    });

    it("renvoie la limite numérique", async () => {
      prisma.subscription.findFirst.mockResolvedValue({ planPrice: { plan: { quotas: { maxCourses: 7 } } } });
      expect(await repo.getQuotaLimit("t1", "maxCourses")).toBe(7);
    });

    it("quota absent ou non numérique : null (illimité)", async () => {
      prisma.subscription.findFirst.mockResolvedValue({ planPrice: { plan: { quotas: { maxCourses: null } } } });
      expect(await repo.getQuotaLimit("t1", "maxCourses")).toBeNull();
      expect(await repo.getQuotaLimit("t1", "inconnu")).toBeNull();
    });
  });

  describe("getCurrentUsage", () => {
    it("maxCourses : hors archivées, du tenant", async () => {
      prisma.course.count.mockResolvedValue(4);
      expect(await repo.getCurrentUsage("t1", "maxCourses")).toBe(4);
      expect(prisma.course.count).toHaveBeenCalledWith({ where: { tenantId: "t1", status: { not: "ARCHIVED" } } });
    });

    it("maxActiveLearners : inscriptions actives des cours du tenant", async () => {
      prisma.enrollment.count.mockResolvedValue(9);
      expect(await repo.getCurrentUsage("t1", "maxActiveLearners")).toBe(9);
      expect(prisma.enrollment.count).toHaveBeenCalledWith({ where: { course: { tenantId: "t1" }, status: "ACTIVE" } });
    });

    it("maxManagers : utilisateurs entreprise actifs", async () => {
      prisma.user.count.mockResolvedValue(2);
      expect(await repo.getCurrentUsage("t1", "maxManagers")).toBe(2);
      expect(prisma.user.count).toHaveBeenCalledWith({ where: { tenantId: "t1", type: "COMPANY_USER", status: "ACTIVE" } });
    });

    it("storageGb : octets convertis en Go, assets refusés exclus", async () => {
      prisma.mediaAsset.aggregate.mockResolvedValue({ _sum: { sizeBytes: 2 * 1024 ** 3 } });
      expect(await repo.getCurrentUsage("t1", "storageGb")).toBe(2);
      expect(prisma.mediaAsset.aggregate).toHaveBeenCalledWith({
        where: { tenantId: "t1", status: { notIn: ["REJECTED", "FAILED"] } },
        _sum: { sizeBytes: true },
      });
      prisma.mediaAsset.aggregate.mockResolvedValue({ _sum: { sizeBytes: null } });
      expect(await repo.getCurrentUsage("t1", "storageGb")).toBe(0);
    });

    it("liveSessionsPerMonth : depuis le 1er du mois à minuit", async () => {
      prisma.liveSession.count.mockResolvedValue(3);
      expect(await repo.getCurrentUsage("t1", "liveSessionsPerMonth")).toBe(3);
      const gte: Date = prisma.liveSession.count.mock.calls[0][0].where.createdAt.gte;
      expect(gte.getDate()).toBe(1);
      expect(gte.getHours()).toBe(0);
      expect(prisma.liveSession.count.mock.calls[0][0].where.tenantId).toBe("t1");
    });

    it("quota inconnu : 0", async () => {
      expect(await repo.getCurrentUsage("t1", "nope")).toBe(0);
    });
  });
});

describe("CommissionRulePrismaRepository", () => {
  const commissionRule = { create: jest.fn(), updateMany: jest.fn(), findUniqueOrThrow: jest.fn(), findFirst: jest.fn(), findMany: jest.fn() };
  const prisma = {
    commissionRule,
    subscription: { findFirst: jest.fn() },
    $transaction: jest.fn(async (cb: (t: unknown) => unknown) => cb({ commissionRule })),
  };
  const repo = new CommissionRulePrismaRepository(prisma as never);
  const rec = {
    id: "r1", scope: "GLOBAL", type: "PERCENT", tenantId: null, planId: null, courseId: null,
    percentRate: dec(10), fixedAmount: null, validFrom: new Date("2025-01-01"), validUntil: null,
  };
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("create persiste et mappe (Decimal -> number)", async () => {
    commissionRule.create.mockResolvedValue(rec);
    const res = await repo.create({ scope: "GLOBAL", type: "PERCENT", percentRate: 10 } as never);
    expect(commissionRule.create.mock.calls[0][0].data).toMatchObject({ scope: "GLOBAL", type: "PERCENT", percentRate: 10 });
    expect(res.percentRate).toBe(10);
    expect(res.fixedAmount).toBeNull();
  });

  it("supersede : refuse si la règle est déjà fermée (concurrence)", async () => {
    commissionRule.updateMany.mockResolvedValue({ count: 0 });
    expect(await repo.supersede("r1", { percentRate: 5, fixedAmount: null })).toBeNull();
    expect(commissionRule.create).not.toHaveBeenCalled();
    expect(commissionRule.updateMany.mock.calls[0][0].where).toMatchObject({ id: "r1" });
  });

  it("supersede : ferme l'ancienne règle et crée la nouvelle avec les mêmes portées", async () => {
    commissionRule.updateMany.mockResolvedValue({ count: 1 });
    commissionRule.findUniqueOrThrow.mockResolvedValue({ ...rec, scope: "TENANT", tenantId: "t1" });
    commissionRule.create.mockResolvedValue({ ...rec, id: "r2", percentRate: dec(5) });
    const res = await repo.supersede("r1", { percentRate: 5, fixedAmount: null });
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(commissionRule.create.mock.calls[0][0].data).toMatchObject({ scope: "TENANT", tenantId: "t1", percentRate: 5, fixedAmount: null });
    expect(res?.id).toBe("r2");
  });

  describe("resolveApplicableRule (priorité formation > entreprise > plan > globale)", () => {
    it("règle formation en premier", async () => {
      commissionRule.findFirst.mockResolvedValueOnce({ ...rec, scope: "COURSE", courseId: "c1" });
      const res = await repo.resolveApplicableRule("PERCENT" as never, "t1", { courseId: "c1" });
      expect(res?.scope).toBe("COURSE");
      expect(commissionRule.findFirst).toHaveBeenCalledTimes(1);
      expect(commissionRule.findFirst.mock.calls[0][0].where).toMatchObject({ type: "PERCENT", scope: "COURSE", courseId: "c1" });
    });

    it("sinon règle entreprise (filtrée par tenantId)", async () => {
      commissionRule.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ ...rec, scope: "TENANT" });
      const res = await repo.resolveApplicableRule("PERCENT" as never, "t1", { courseId: "c1" });
      expect(res?.scope).toBe("TENANT");
      expect(commissionRule.findFirst.mock.calls[1][0].where).toMatchObject({ scope: "TENANT", tenantId: "t1" });
    });

    it("sinon règle du plan fourni", async () => {
      commissionRule.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ ...rec, scope: "PLAN" });
      const res = await repo.resolveApplicableRule("PERCENT" as never, "t1", { planId: "p1" });
      expect(res?.scope).toBe("PLAN");
      expect(commissionRule.findFirst.mock.calls[1][0].where).toMatchObject({ scope: "PLAN", planId: "p1" });
      expect(prisma.subscription.findFirst).not.toHaveBeenCalled();
    });

    it("plan déduit de l'abonnement courant du tenant", async () => {
      commissionRule.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ ...rec, scope: "PLAN" });
      prisma.subscription.findFirst.mockResolvedValue({ planPrice: { planId: "p9" } });
      await repo.resolveApplicableRule("PERCENT" as never, "t1");
      expect(prisma.subscription.findFirst.mock.calls[0][0].where).toEqual({ tenantId: "t1", status: ACTIVE });
      expect(commissionRule.findFirst.mock.calls[1][0].where).toMatchObject({ scope: "PLAN", planId: "p9" });
    });

    it("sinon règle globale", async () => {
      commissionRule.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(null).mockResolvedValueOnce(rec);
      prisma.subscription.findFirst.mockResolvedValue({ planPrice: { planId: "p9" } });
      const res = await repo.resolveApplicableRule("PERCENT" as never, "t1");
      expect(res?.scope).toBe("GLOBAL");
    });

    it("aucune règle, aucun abonnement : null sans interroger la portée plan", async () => {
      commissionRule.findFirst.mockResolvedValue(null);
      prisma.subscription.findFirst.mockResolvedValue(null);
      expect(await repo.resolveApplicableRule("FIXED" as never, "t1")).toBeNull();
      expect(commissionRule.findFirst).toHaveBeenCalledTimes(2);
    });
  });

  it("listAll trie par validFrom décroissant", async () => {
    commissionRule.findMany.mockResolvedValue([rec]);
    const res = await repo.listAll();
    expect(commissionRule.findMany).toHaveBeenCalledWith({ orderBy: { validFrom: "desc" } });
    expect(res).toHaveLength(1);
  });
});
