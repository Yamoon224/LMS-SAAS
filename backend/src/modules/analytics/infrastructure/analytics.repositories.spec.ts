import { AI_ANOMALY_MIN_CREDITS } from "../domain/admin-alerts";
import { SUPERVISION_MAX_ROWS } from "../domain/supervision";

import { AdminAlertsPrismaRepository } from "./admin-alerts.prisma-repository";
import { AiConsumptionPrismaRepository } from "./ai-consumption.prisma-repository";
import { AnalyticsPrismaRepository } from "./analytics.prisma-repository";
import { PlatformHealthPrismaRepository } from "./platform-health.prisma-repository";
import { SupervisionPrismaRepository } from "./supervision.prisma-repository";

/** Mock Prisma paresseux : chaque modèle/méthode est un jest.fn créé à la demande. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mockPrisma(): any {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const models: Record<string, any> = {};
  return new Proxy(
    {},
    {
      get: (_t, name: string) => {
        if (name.startsWith("$")) return (models[name] ??= jest.fn());
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (models[name] ??= new Proxy({} as Record<string, any>, { get: (t, k: string) => (t[k] ??= jest.fn()) }));
      },
    },
  );
}

const range = { from: new Date("2025-01-01"), to: new Date("2025-01-31") };

describe("AnalyticsPrismaRepository", () => {
  describe("getBusinessRawMetrics", () => {
    const setup = (revenue: number | null, top: { courseId: string; n: number }[]) => {
      const p = mockPrisma();
      p.enrollment.count.mockResolvedValueOnce(10).mockResolvedValueOnce(4).mockResolvedValueOnce(3).mockResolvedValueOnce(20);
      p.ledgerEntry.aggregate.mockResolvedValue({ _sum: { amount: revenue } });
      p.certificate.count.mockResolvedValue(2);
      p.enrollment.groupBy.mockResolvedValue(top.map((t) => ({ courseId: t.courseId, _count: { courseId: t.n } })));
      p.course.findMany.mockResolvedValue([{ id: "c1", title: "Cours 1" }]);
      return { p, repo: new AnalyticsPrismaRepository(p) };
    };

    it("agrège et filtre toutes les requêtes par tenant", async () => {
      const { p, repo } = setup(5000, [
        { courseId: "c1", n: 7 },
        { courseId: "c2", n: 1 },
      ]);
      const res = await repo.getBusinessRawMetrics("t1", range);
      expect(res).toEqual({
        activeLearnersCount: 10,
        newEnrollmentsCount: 4,
        completedEnrollmentsCount: 3,
        totalRelevantEnrollmentsCount: 20,
        grossRevenue: 5000,
        netRevenue: 5000,
        certificatesIssuedCount: 2,
        topCourses: [
          { courseId: "c1", title: "Cours 1", enrollmentsCount: 7 },
          { courseId: "c2", title: "", enrollmentsCount: 1 },
        ],
      });
      for (const call of p.enrollment.count.mock.calls) expect(call[0].where.course).toEqual({ tenantId: "t1" });
      expect(p.ledgerEntry.aggregate.mock.calls[0][0].where).toMatchObject({
        tenantId: "t1", account: "TENANT", direction: "CREDIT", sourceType: "SALE",
      });
      expect(p.certificate.count.mock.calls[0][0].where.enrollment).toEqual({ course: { tenantId: "t1" } });
      expect(p.enrollment.groupBy.mock.calls[0][0]).toMatchObject({ take: 5, where: { course: { tenantId: "t1" } } });
      expect(p.course.findMany).toHaveBeenCalledWith({ where: { id: { in: ["c1", "c2"] } }, select: { id: true, title: true } });
    });

    it("revenu absent : 0", async () => {
      const { repo } = setup(null, []);
      const res = await repo.getBusinessRawMetrics("t1", range);
      expect(res.grossRevenue).toBe(0);
      expect(res.topCourses).toEqual([]);
    });
  });

  it("getPlatformTrendsRaw convertit bigint en nombres et passe la granularité", async () => {
    const p = mockPrisma();
    p.$queryRaw
      .mockResolvedValueOnce([{ bucket: "2025-01-01", count: 3n }])
      .mockResolvedValueOnce([{ bucket: "2025-01-02", count: 4n }])
      .mockResolvedValueOnce([{ bucket: "2025-01-03", count: 5n }])
      .mockResolvedValueOnce([{ bucket: "2025-01-04", amount: 600n }]);
    p.tenant.groupBy.mockResolvedValue([{ status: "ACTIVE", _count: { _all: 8 } }]);
    p.subscription.groupBy.mockResolvedValue([{ status: "TRIALING", _count: { _all: 2 } }]);
    const repo = new AnalyticsPrismaRepository(p);
    const res = await repo.getPlatformTrendsRaw(range, "month");
    expect(res).toEqual({
      tenants: [{ bucket: "2025-01-01", count: 3 }],
      enrollments: [{ bucket: "2025-01-02", count: 4 }],
      certificates: [{ bucket: "2025-01-03", count: 5 }],
      commissions: [{ bucket: "2025-01-04", amount: 600 }],
      tenantsByStatus: [{ status: "ACTIVE", count: 8 }],
      subscriptionsByStatus: [{ status: "TRIALING", count: 2 }],
    });
    expect(p.$queryRaw).toHaveBeenCalledTimes(4);
    const firstCall = p.$queryRaw.mock.calls[0];
    expect(firstCall[0].join("?")).toContain("tenants");
    expect(JSON.stringify(firstCall.slice(1))).toContain("month");
    p.$queryRaw.mockResolvedValue([]);
    await repo.getPlatformTrendsRaw(range, "day");
    expect(JSON.stringify(p.$queryRaw.mock.calls[4].slice(1))).toContain("day");
  });

  it("getPlatformRawMetrics : agrégats plateforme avec valeurs par défaut", async () => {
    const p = mockPrisma();
    p.tenant.count.mockResolvedValueOnce(5).mockResolvedValueOnce(2).mockResolvedValueOnce(1);
    p.subscription.count.mockResolvedValueOnce(3).mockResolvedValueOnce(9).mockResolvedValueOnce(4);
    p.subscription.findMany.mockResolvedValue([{ planPrice: { amount: 100, period: "MONTHLY" } }]);
    p.user.count.mockResolvedValue(50);
    p.course.count.mockResolvedValue(12);
    p.ledgerEntry.aggregate.mockResolvedValue({ _sum: { amount: null } });
    p.payment.aggregate.mockResolvedValue({ _sum: { amount: 700 } });
    p.certificate.count.mockResolvedValue(6);
    const res = await new AnalyticsPrismaRepository(p).getPlatformRawMetrics(range);
    expect(res).toEqual({
      activeTenantsCount: 5,
      newTenantsCount: 2,
      canceledSubscriptionsCount: 3,
      activeSubscriptionsAtPeriodStartCount: 9,
      activeSubscriptionAmounts: [{ amount: 100, period: "MONTHLY" }],
      totalLearnersCount: 50,
      totalCoursesCount: 12,
      platformCommissionRevenue: 0,
      trialingTenantsCount: 4,
      suspendedTenantsCount: 1,
      creditRevenue: 700,
      certificatesIssuedCount: 6,
    });
    expect(p.ledgerEntry.aggregate.mock.calls[0][0].where).toMatchObject({
      account: "PLATFORM", sourceType: { in: ["COMMISSION", "OFFLINE_COMMISSION"] },
    });
    expect(p.payment.aggregate.mock.calls[0][0].where).toMatchObject({ type: "CREDIT_PURCHASE", status: "SUCCEEDED" });
  });
});

describe("AiConsumptionPrismaRepository", () => {
  it("getJobAggregates : liste vide sans requête tenant", async () => {
    const p = mockPrisma();
    p.translationJob.groupBy.mockResolvedValue([]);
    expect(await new AiConsumptionPrismaRepository(p).getJobAggregates(range)).toEqual([]);
    expect(p.tenant.findMany).not.toHaveBeenCalled();
  });

  it("getJobAggregates : noms de tenants, repli sur l'id, sommes nulles à 0", async () => {
    const p = mockPrisma();
    p.translationJob.groupBy.mockResolvedValue([
      { tenantId: "t1", status: "DONE", _count: { _all: 2 }, _sum: { debitedCredits: 30, wordCount: 400 } },
      { tenantId: "t2", status: "FAILED", _count: { _all: 1 }, _sum: { debitedCredits: null, wordCount: null } },
      { tenantId: "t1", status: "FAILED", _count: { _all: 1 }, _sum: { debitedCredits: 0, wordCount: 0 } },
    ]);
    p.tenant.findMany.mockResolvedValue([{ id: "t1", name: "Acme" }]);
    const res = await new AiConsumptionPrismaRepository(p).getJobAggregates(range);
    expect(p.tenant.findMany.mock.calls[0][0].where).toEqual({ id: { in: ["t1", "t2"] } });
    expect(res[0]).toEqual({ tenantId: "t1", tenantName: "Acme", status: "DONE", jobsCount: 2, debitedCredits: 30, words: 400 });
    expect(res[1]).toEqual({ tenantId: "t2", tenantName: "t2", status: "FAILED", jobsCount: 1, debitedCredits: 0, words: 0 });
    expect(p.translationJob.groupBy.mock.calls[0][0].where).toEqual({ createdAt: { gte: range.from, lte: range.to } });
  });

  it("getCreditPackSales ignore les paiements sans pack", async () => {
    const p = mockPrisma();
    p.payment.findMany.mockResolvedValue([
      { amount: 10, creditPack: { creditsAmount: 100 } },
      { amount: 5, creditPack: null },
    ]);
    expect(await new AiConsumptionPrismaRepository(p).getCreditPackSales()).toEqual([{ amount: 10, credits: 100 }]);
    expect(p.payment.findMany.mock.calls[0][0].where).toEqual({
      type: "CREDIT_PURCHASE", status: "SUCCEEDED", creditPackId: { not: null },
    });
  });
});

describe("PlatformHealthPrismaRepository", () => {
  it("getWebhookCounts", async () => {
    const p = mockPrisma();
    const since = new Date("2025-01-01");
    p.webhookEvent.groupBy.mockResolvedValue([{ providerCode: "PAYSTACK", outcome: "ERROR", _count: { _all: 3 } }]);
    expect(await new PlatformHealthPrismaRepository(p).getWebhookCounts(since)).toEqual([
      { providerCode: "PAYSTACK", outcome: "ERROR", count: 3 },
    ]);
    expect(p.webhookEvent.groupBy.mock.calls[0][0].where).toEqual({ receivedAt: { gte: since } });
  });

  it("getStorageByTenant : vide, puis noms avec repli", async () => {
    const p = mockPrisma();
    const repo = new PlatformHealthPrismaRepository(p);
    p.mediaAsset.groupBy.mockResolvedValueOnce([]);
    expect(await repo.getStorageByTenant()).toEqual([]);
    expect(p.tenant.findMany).not.toHaveBeenCalled();
    p.mediaAsset.groupBy.mockResolvedValueOnce([
      { tenantId: "t1", _sum: { sizeBytes: 100 }, _count: { _all: 2 } },
      { tenantId: "t2", _sum: { sizeBytes: null }, _count: { _all: 0 } },
    ]);
    p.tenant.findMany.mockResolvedValue([{ id: "t1", name: "Acme" }]);
    expect(await repo.getStorageByTenant()).toEqual([
      { tenantId: "t1", tenantName: "Acme", bytes: 100, assets: 2 },
      { tenantId: "t2", tenantName: "t2", bytes: 0, assets: 0 },
    ]);
  });
});

describe("SupervisionPrismaRepository", () => {
  it("listCourses : filtre tenant, limite, fusion des langues", async () => {
    const p = mockPrisma();
    const createdAt = new Date();
    p.course.findMany.mockResolvedValue([
      {
        id: "c1", title: "T", tenantId: "t1", tenant: { name: "Acme" }, status: "PUBLISHED", type: "ONLINE",
        sourceLocale: "fr", price: 10, currency: "XOF", createdAt, locales: [{ locale: "en" }, { locale: "fr" }],
        _count: { enrollments: 4 },
      },
    ]);
    const res = await new SupervisionPrismaRepository(p).listCourses({ tenantId: "t1" });
    const arg = p.course.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ tenantId: "t1" });
    expect(arg.take).toBe(SUPERVISION_MAX_ROWS);
    expect(arg.orderBy).toEqual({ createdAt: "desc" });
    expect(res[0]).toMatchObject({ id: "c1", tenantName: "Acme", locales: ["fr", "en"], enrollmentsCount: 4, price: 10 });
  });

  it("listLearners : nom complet, tenant absent -> '-', filtre LEARNER", async () => {
    const p = mockPrisma();
    p.user.findMany.mockResolvedValue([
      { id: "u1", firstName: "Ada", lastName: "L", email: "a@b", tenantId: "t1", tenant: { name: "Acme" }, status: "ACTIVE", lastLoginAt: null, createdAt: new Date(), _count: { enrollments: 2 } },
      { id: "u2", firstName: "Bob", lastName: "", email: "b@b", tenantId: null, tenant: null, status: "ACTIVE", lastLoginAt: null, createdAt: new Date(), _count: { enrollments: 0 } },
    ]);
    const res = await new SupervisionPrismaRepository(p).listLearners({});
    expect(p.user.findMany.mock.calls[0][0].where).toEqual({ type: "LEARNER", tenantId: undefined });
    expect(res.map((r) => r.fullName)).toEqual(["Ada L", "Bob"]);
    expect(res.map((r) => r.tenantName)).toEqual(["Acme", "-"]);
    expect(res[0]!.enrollmentsCount).toBe(2);
  });

  it("listCertificates : portée par tenant du cours", async () => {
    const p = mockPrisma();
    const issuedAt = new Date();
    p.certificate.findMany.mockResolvedValue([
      {
        number: "N1", status: "VALID", learnerNameSnapshot: "Ada", courseTitleSnapshot: "T", scorePercent: 90, issuedAt,
        revokedAt: null, enrollment: { course: { tenantId: "t1", tenant: { name: "Acme" } } },
      },
    ]);
    const res = await new SupervisionPrismaRepository(p).listCertificates({ tenantId: "t1" });
    expect(p.certificate.findMany.mock.calls[0][0].where).toEqual({ enrollment: { course: { tenantId: "t1" } } });
    expect(res[0]).toEqual({
      number: "N1", status: "VALID", learnerName: "Ada", courseTitle: "T", tenantId: "t1", tenantName: "Acme",
      scorePercent: 90, issuedAt, revokedAt: null,
    });
  });

  it("listTransactions : sélection sans charge brute", async () => {
    const p = mockPrisma();
    const createdAt = new Date();
    p.payment.findMany.mockResolvedValue([
      {
        id: "p1", type: "SALE", method: "CARD", status: "SUCCEEDED", tenantId: "t1", tenant: { name: "Acme" },
        providerReference: "ref", amount: 100, currency: "XOF", providerFee: 2, createdAt,
      },
    ]);
    const res = await new SupervisionPrismaRepository(p).listTransactions({ tenantId: "t1" });
    const arg = p.payment.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ tenantId: "t1" });
    expect(arg.select).not.toHaveProperty("rawPayload");
    expect(res[0]).toMatchObject({ id: "p1", tenantName: "Acme", providerFee: 2, amount: 100 });
  });
});

describe("AdminAlertsPrismaRepository", () => {
  const now = new Date("2025-06-15T12:00:00Z");

  const base = () => {
    const p = mockPrisma();
    p.payment.count.mockResolvedValue(1);
    p.subscription.count.mockResolvedValueOnce(2).mockResolvedValueOnce(3).mockResolvedValueOnce(4);
    p.tenant.count.mockResolvedValue(5);
    p.webhookEvent.count.mockResolvedValue(6);
    p.mediaAsset.count.mockResolvedValue(7);
    p.saleInvoice.count.mockResolvedValue(8);
    p.saleCreditNote.count.mockResolvedValue(9);
    const oldest = new Date("2025-06-01");
    p.payout.aggregate.mockResolvedValue({ _count: { _all: 2 }, _min: { requestedAt: oldest } });
    p.refund.aggregate.mockResolvedValue({ _count: { _all: 0 }, _min: { requestedAt: null } });
    return { p, oldest };
  };

  it("sans gros consommateur IA : agrège tous les compteurs", async () => {
    const { p, oldest } = base();
    p.creditLedgerEntry.groupBy.mockResolvedValue([{ walletId: "w1", _sum: { amount: -10 } }]);
    const res = await new AdminAlertsPrismaRepository(p).getRawAlerts(now);
    expect(res).toEqual({
      failedPayments: 1,
      subscriptionsExpiringSoon: 2,
      subscriptionsInGrace: 3,
      subscriptionsExpiredRecently: 4,
      pendingPayouts: { count: 2, oldestAt: oldest },
      pendingRefunds: { count: 0, oldestAt: null },
      suspendedTenants: 5,
      webhookFailures: 6,
      aiUsage: [],
      mediaAnalysisFailed: 7,
      einvoicesRejected: 17,
    });
    expect(p.payout.aggregate.mock.calls[0][0].where).toEqual({ status: { in: ["REQUESTED", "VALIDATED"] } });
    expect(p.refund.aggregate.mock.calls[0][0].where).toEqual({ status: "ACCEPTED" });
    expect(p.webhookEvent.count.mock.calls[0][0].where).toMatchObject({ resolvedAt: null, outcome: { in: ["ERROR", "UNKNOWN_REFERENCE"] } });
    expect(p.creditWallet.findMany).not.toHaveBeenCalled();
  });

  it("gros consommateurs : comparaison à la référence, portefeuille sans tenant ignoré", async () => {
    const { p } = base();
    p.creditLedgerEntry.groupBy
      .mockResolvedValueOnce([
        { walletId: "w1", _sum: { amount: -(AI_ANOMALY_MIN_CREDITS + 1) } },
        { walletId: "w2", _sum: { amount: -AI_ANOMALY_MIN_CREDITS } },
        { walletId: "w3", _sum: { amount: null } },
      ])
      .mockResolvedValueOnce([{ walletId: "w1", _sum: { amount: -100 } }, { walletId: "w2", _sum: { amount: null } }]);
    p.creditWallet.findMany.mockResolvedValue([{ id: "w1", tenant: { id: "t1", name: "Acme" } }]);
    const res = await new AdminAlertsPrismaRepository(p).getRawAlerts(now);
    expect(res.aiUsage).toEqual([{ tenantId: "t1", tenantName: "Acme", recentCredits: AI_ANOMALY_MIN_CREDITS + 1, baselineCredits: 100 }]);
    expect(p.creditWallet.findMany.mock.calls[0][0].where).toEqual({ id: { in: ["w1", "w2"] } });
    expect(p.creditLedgerEntry.groupBy.mock.calls[1][0].where.walletId).toEqual({ in: ["w1", "w2"] });
  });
});
