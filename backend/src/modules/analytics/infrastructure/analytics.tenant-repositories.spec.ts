import { CourseReportPrismaRepository } from "./course-report.prisma-repository";
import { OfflineSalesPrismaRepository } from "./offline-sales.prisma-repository";
import { TenantOverviewPrismaRepository } from "./tenant-overview.prisma-repository";

/** Mock Prisma paresseux : chaque modèle/méthode est un jest.fn créé à la demande. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mockPrisma(): any {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const models: Record<string, any> = {};
  return new Proxy(
    {},
    {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      get: (_t, name: string) => (models[name] ??= new Proxy({} as Record<string, any>, { get: (t, k: string) => (t[k] ??= jest.fn()) })),
    },
  );
}

describe("CourseReportPrismaRepository", () => {
  const question = (id: string, correct: string[]) => ({
    id,
    statementHtml: `<p>${id}</p>`,
    options: [
      { id: `${id}a`, isCorrect: correct.includes(`${id}a`) },
      { id: `${id}b`, isCorrect: correct.includes(`${id}b`) },
    ],
  });

  it("cours d'un autre tenant ou inexistant : null, filtre tenantId", async () => {
    const p = mockPrisma();
    p.course.findFirst.mockResolvedValue(null);
    expect(await new CourseReportPrismaRepository(p).getRawCourseReport("t1", "c1")).toBeNull();
    expect(p.course.findFirst.mock.calls[0][0].where).toEqual({ id: "c1", tenantId: "t1" });
    expect(p.enrollment.count).not.toHaveBeenCalled();
  });

  it("construit le rapport : entonnoir, modules, questions, tentatives", async () => {
    const p = mockPrisma();
    p.course.findFirst.mockResolvedValue({
      id: "c1",
      title: "Cours",
      exam: { id: "e1", questions: [question("qe", ["qea"])] },
      modules: [
        { id: "m1", title: "M1", order: 1, quiz: { id: "z1", questions: [question("q1", ["q1b"])] } },
        { id: "m2", title: "M2", order: 2, quiz: null },
      ],
    });
    p.enrollment.count.mockResolvedValueOnce(10).mockResolvedValueOnce(8).mockResolvedValueOnce(5).mockResolvedValueOnce(2);
    p.attempt.findMany.mockResolvedValue([
      { quizId: "z1", status: "PASSED", questionIds: ["q1"], answers: [{ q: 1 }] },
      { quizId: null, status: "FAILED", questionIds: null, answers: "oops" },
    ]);
    const res = await new CourseReportPrismaRepository(p).getRawCourseReport("t1", "c1");
    expect(res).toEqual({
      courseId: "c1",
      courseTitle: "Cours",
      enrolledCount: 10,
      startedCount: 8,
      moduleValidatedCount: 5,
      examPassedCount: 2,
      modules: [
        { moduleId: "m1", title: "M1", order: 1, quizId: "z1" },
        { moduleId: "m2", title: "M2", order: 2, quizId: null },
      ],
      questions: [
        { id: "q1", statementHtml: "<p>q1</p>", scope: "M1", correctOptionIds: ["q1b"] },
        { id: "qe", statementHtml: "<p>qe</p>", scope: "Examen", correctOptionIds: ["qea"] },
      ],
      attempts: [
        { quizId: "z1", status: "PASSED", questionIds: ["q1"], answers: [{ q: 1 }] },
        { quizId: null, status: "FAILED", questionIds: [], answers: [] },
      ],
    });
    expect(p.attempt.findMany.mock.calls[0][0]).toMatchObject({
      where: { enrollment: { courseId: "c1" }, OR: [{ quizId: { in: ["z1"] } }, { examId: "e1" }] },
      take: 5000,
    });
    expect(p.enrollment.count.mock.calls[2][0].where).toEqual({
      courseId: "c1",
      attempts: { some: { status: "PASSED", quizId: { in: ["z1"] } } },
    });
  });

  it("sans quiz ni examen : pas de requête de tentatives ni de validation", async () => {
    const p = mockPrisma();
    p.course.findFirst.mockResolvedValue({ id: "c1", title: "C", exam: null, modules: [{ id: "m", title: "M", order: 1, quiz: null }] });
    p.enrollment.count.mockResolvedValue(3);
    const res = await new CourseReportPrismaRepository(p).getRawCourseReport("t1", "c1");
    expect(res).toMatchObject({ enrolledCount: 3, startedCount: 3, moduleValidatedCount: 0, examPassedCount: 0, questions: [], attempts: [] });
    expect(p.attempt.findMany).not.toHaveBeenCalled();
    expect(p.enrollment.count).toHaveBeenCalledTimes(2);
  });

  it("examen seul : filtre sur examId", async () => {
    const p = mockPrisma();
    p.course.findFirst.mockResolvedValue({ id: "c1", title: "C", exam: { id: "e1", questions: [] }, modules: [] });
    p.enrollment.count.mockResolvedValue(1);
    p.attempt.findMany.mockResolvedValue([]);
    await new CourseReportPrismaRepository(p).getRawCourseReport("t1", "c1");
    expect(p.attempt.findMany.mock.calls[0][0].where.OR).toEqual([{ examId: "e1" }]);
  });
});

describe("TenantOverviewPrismaRepository", () => {
  const owner = { id: "u1", firstName: "Ada", lastName: "L", email: "a@b", phone: "1", status: "ACTIVE" };

  it("findProfile : filtre par id, sélection sans secrets", async () => {
    const p = mockPrisma();
    p.tenant.findUnique.mockResolvedValue({ id: "t1" });
    expect(await new TenantOverviewPrismaRepository(p).findProfile("t1")).toEqual({ id: "t1" });
    const arg = p.tenant.findUnique.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "t1" });
    expect(Object.keys(arg.select)).not.toContain("payoutAccount");
  });

  it("findOwners : rôle propriétaire du tenant, nom complet", async () => {
    const p = mockPrisma();
    p.user.findMany.mockResolvedValue([owner, { ...owner, id: "u2", lastName: "" }]);
    const res = await new TenantOverviewPrismaRepository(p).findOwners("t1");
    expect(p.user.findMany.mock.calls[0][0].where).toEqual({
      tenantId: "t1",
      roles: { some: { role: { name: "Propriétaire d'entreprise" } } },
    });
    expect(res.map((r) => r.fullName)).toEqual(["Ada L", "Ada"]);
  });

  describe("listOwnerInvitations", () => {
    const future = new Date(Date.now() + 86_400_000);
    const past = new Date(Date.now() - 86_400_000);

    it("déduit l'état de l'invitation", async () => {
      const p = mockPrisma();
      const owners = ["none", "done", "expired", "pending"].map((k) => ({ ...owner, id: k }));
      p.user.findMany.mockResolvedValue(owners);
      const tokens: Record<string, unknown> = {
        none: null,
        done: { createdAt: past, expiresAt: future, consumedAt: past },
        expired: { createdAt: past, expiresAt: past, consumedAt: null },
        pending: { createdAt: past, expiresAt: future, consumedAt: null },
      };
      p.invitationToken.findFirst.mockImplementation(async ({ where }: { where: { userId: string } }) => tokens[where.userId]);
      p.notification.findFirst.mockImplementation(async ({ where }: { where: { recipientUserId: string } }) =>
        where.recipientUserId === "pending"
          ? { channel: "EMAIL", locale: "fr", payload: null, status: "SENT", sentAt: past, errorMessage: null }
          : null,
      );
      const res = await new TenantOverviewPrismaRepository(p).listOwnerInvitations("t1");
      expect(res.map((r) => r.state)).toEqual(["NOT_INVITED", "ACTIVATED", "EXPIRED", "PENDING"]);
      expect(res[0]).toMatchObject({ issuedAt: null, expiresAt: null, consumedAt: null, message: null });
      expect(res[3]!.message).toEqual({ channel: "EMAIL", locale: "fr", payload: {}, status: "SENT", sentAt: past, errorMessage: null });
      expect(res[3]!.recipient).toEqual({ userId: "pending", fullName: "Ada L", email: "a@b" });
      expect(p.notification.findFirst.mock.calls[0][0].where.templateKey).toBe("user.invited");
    });
  });

  it("listSubscriptions : limite, tri, mapping du plan", async () => {
    const p = mockPrisma();
    const now = new Date();
    p.subscription.findMany.mockResolvedValue([
      {
        id: "s1", status: "ACTIVE", autoRenew: true, startedAt: now, currentPeriodEnd: now, graceEndsAt: null, canceledAt: null,
        createdAt: now, discountPercent: 5, discountAmount: null, discountPeriodsRemaining: 1, isComplimentary: false,
        planPrice: { amount: 100, period: "MONTHLY", currency: "XOF", plan: { name: "Pro", quotas: { maxCourses: 3 } } },
      },
    ]);
    const res = await new TenantOverviewPrismaRepository(p).listSubscriptions("t1", 5);
    const arg = p.subscription.findMany.mock.calls[0][0];
    expect(arg).toMatchObject({ where: { tenantId: "t1" }, take: 5, orderBy: { createdAt: "desc" } });
    expect(res[0]).toMatchObject({ id: "s1", planName: "Pro", quotas: { maxCourses: 3 }, amount: 100, discountPercent: 5 });
  });

  describe("getUsageCounts", () => {
    const setup = (wallet: unknown, login: Date | null, enroll: Date | null, bytes: number | null) => {
      const p = mockPrisma();
      p.course.count.mockResolvedValueOnce(5).mockResolvedValueOnce(3);
      p.enrollment.count.mockResolvedValue(7);
      p.user.count.mockResolvedValueOnce(20).mockResolvedValueOnce(2);
      p.mediaAsset.aggregate.mockResolvedValue({ _sum: { sizeBytes: bytes } });
      p.liveSession.count.mockResolvedValue(4);
      p.creditWallet.findUnique.mockResolvedValue(wallet);
      p.user.aggregate.mockResolvedValue({ _max: { lastLoginAt: login } });
      p.enrollment.aggregate.mockResolvedValue({ _max: { updatedAt: enroll } });
      return p;
    };

    it("compteurs et dernière activité = max des dates", async () => {
      const login = new Date("2025-03-01");
      const enroll = new Date("2025-04-01");
      const p = setup({ balance: 50 }, login, enroll, 1024);
      const res = await new TenantOverviewPrismaRepository(p).getUsageCounts("t1", new Date(2025, 4, 15));
      expect(res).toEqual({
        courses: 5, publishedCourses: 3, activeLearners: 7, totalLearners: 20, managers: 2, storageBytes: 1024,
        liveSessionsThisMonth: 4, creditsBalance: 50, lastActivityAt: enroll,
      });
      expect(p.liveSession.count.mock.calls[0][0].where).toEqual({ tenantId: "t1", createdAt: { gte: new Date(2025, 4, 1) } });
      expect(p.creditWallet.findUnique.mock.calls[0][0].where).toEqual({ tenantId: "t1" });
    });

    it("valeurs vides : zéros et lastActivityAt null", async () => {
      const p = setup(null, null, null, null);
      const res = await new TenantOverviewPrismaRepository(p).getUsageCounts("t1", new Date());
      expect(res).toMatchObject({ storageBytes: 0, creditsBalance: 0, lastActivityAt: null });
    });

    it("une seule date renseignée", async () => {
      const login = new Date("2025-03-01");
      const p = setup(null, login, null, 0);
      expect((await new TenantOverviewPrismaRepository(p).getUsageCounts("t1", new Date())).lastActivityAt).toEqual(login);
    });
  });

  it("listUsers : comptes entreprise du tenant, sans hash ni secret 2FA", async () => {
    const p = mockPrisma();
    p.user.findMany.mockResolvedValue([
      {
        id: "u1", firstName: "Ada", lastName: "L", email: "a@b", type: "COMPANY_USER", status: "ACTIVE", twoFactorEnabled: true,
        lastLoginAt: null, createdAt: new Date(), roles: [{ role: { name: "Admin" } }, { role: { name: "Éditeur" } }],
      },
    ]);
    const res = await new TenantOverviewPrismaRepository(p).listUsers("t1", 10);
    const arg = p.user.findMany.mock.calls[0][0];
    expect(arg).toMatchObject({ where: { tenantId: "t1", type: "COMPANY_USER" }, take: 10 });
    expect(arg.select).not.toHaveProperty("passwordHash");
    expect(arg.select).not.toHaveProperty("twoFactorSecret");
    expect(res[0]).toMatchObject({ fullName: "Ada L", roles: ["Admin", "Éditeur"], twoFactorEnabled: true });
  });

  describe("getFinances", () => {
    const setup = (ledger: unknown[], sums: Array<number | null>) => {
      const p = mockPrisma();
      p.payment.findMany.mockResolvedValue(["pay"]);
      p.payout.findMany.mockResolvedValue(["po"]);
      p.refund.findMany.mockResolvedValue(["re"]);
      p.ledgerEntry.groupBy.mockResolvedValue(ledger);
      p.payment.aggregate.mockResolvedValue({ _sum: { amount: sums[0] } });
      p.payment.count.mockResolvedValue(3);
      p.payout.aggregate.mockResolvedValue({ _sum: { amount: sums[1] } });
      p.refund.aggregate.mockResolvedValue({ _sum: { amount: sums[2] } });
      return p;
    };

    it("solde = crédits - débits du compte TENANT, scoping tenant partout", async () => {
      const p = setup([{ direction: "CREDIT", _sum: { amount: 1000 } }, { direction: "DEBIT", _sum: { amount: 300 } }], [900, 200, 50]);
      const res = await new TenantOverviewPrismaRepository(p).getFinances("t1", "XOF", 20);
      expect(res).toEqual({
        summary: {
          currency: "XOF", ledgerBalance: 700, succeededPaymentsAmount: 900, failedPaymentsCount: 3,
          executedPayoutsAmount: 200, refundedAmount: 50,
        },
        payments: ["pay"],
        payouts: ["po"],
        refunds: ["re"],
      });
      expect(p.ledgerEntry.groupBy.mock.calls[0][0].where).toEqual({ tenantId: "t1", account: "TENANT" });
      expect(p.payment.findMany.mock.calls[0][0]).toMatchObject({ where: { tenantId: "t1" }, take: 20 });
      expect(p.payout.aggregate.mock.calls[0][0].where).toEqual({ tenantId: "t1", status: "EXECUTED" });
    });

    it("sans écritures ni agrégats : zéros", async () => {
      const p = setup([], [null, null, null]);
      const res = await new TenantOverviewPrismaRepository(p).getFinances("t1", "XOF", 5);
      expect(res.summary).toMatchObject({
        ledgerBalance: 0, succeededPaymentsAmount: 0, executedPayoutsAmount: 0, refundedAmount: 0,
      });
    });
  });

  it("listAudit : nom de l'acteur ou null", async () => {
    const p = mockPrisma();
    const createdAt = new Date();
    p.auditLog.findMany.mockResolvedValue([
      { id: "a1", action: "x", objectType: "Tenant", objectId: "t1", createdAt, actor: { firstName: "Ada", lastName: "L" } },
      { id: "a2", action: "y", objectType: "Tenant", objectId: "t1", createdAt, actor: null },
    ]);
    const res = await new TenantOverviewPrismaRepository(p).listAudit("t1", 30);
    expect(p.auditLog.findMany.mock.calls[0][0]).toMatchObject({ where: { tenantId: "t1" }, take: 30, orderBy: { createdAt: "desc" } });
    expect(res.map((r) => r.actorName)).toEqual(["Ada L", null]);
  });
});

describe("OfflineSalesPrismaRepository", () => {
  const rec = (over: Record<string, unknown> = {}) => ({
    id: "e1", status: "PENDING", pricePaid: 100, currency: "XOF", offlinePaymentReference: "REF", offlinePaymentAmount: null,
    refusalReason: null, createdAt: new Date("2025-01-05"),
    user: { firstName: "Ada", lastName: "L", email: "a@b" },
    course: { title: "T", tenantId: "t1", tenant: { name: "Acme" } },
    ...over,
  });
  const from = new Date("2025-01-01");
  const to = new Date("2025-02-01");

  it("sans filtres optionnels : plage + critère hors plateforme, limite", async () => {
    const p = mockPrisma();
    p.enrollment.findMany.mockResolvedValue([rec()]);
    const res = await new OfflineSalesPrismaRepository(p).list({ from, to }, 50);
    const arg = p.enrollment.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({
      createdAt: { gte: from, lte: to },
      OR: [{ offlinePaymentReference: { not: null } }, { offlinePaymentAmount: { not: null } }],
    });
    expect(arg.take).toBe(50);
    expect(arg.orderBy).toEqual({ createdAt: "desc" });
    expect(res[0]).toEqual({
      enrollmentId: "e1", tenantId: "t1", tenantName: "Acme", courseTitle: "T", learnerName: "Ada L", learnerEmail: "a@b",
      status: "PENDING", reference: "REF", declaredAmount: 100, currency: "XOF", refusalReason: null, createdAt: new Date("2025-01-05"),
    });
  });

  it("filtres statut et tenant, montant déclaré prioritaire", async () => {
    const p = mockPrisma();
    p.enrollment.findMany.mockResolvedValue([rec({ offlinePaymentAmount: 80, user: { firstName: "Bob", lastName: "", email: "b@b" } })]);
    const res = await new OfflineSalesPrismaRepository(p).list({ from, to, status: "REFUSED", tenantId: "t1" } as never, 10);
    const where = p.enrollment.findMany.mock.calls[0][0].where;
    expect(where.status).toBe("REFUSED");
    expect(where.course).toEqual({ tenantId: "t1" });
    expect(res[0]!.declaredAmount).toBe(80);
    expect(res[0]!.learnerName).toBe("Bob");
  });
});
