import { EnrollmentPrismaRepository } from "./enrollment.prisma-repository";

const record = (over: Record<string, unknown> = {}) => ({
  id: "e1",
  userId: "u1",
  courseId: "c1",
  status: "ACTIVE",
  pricePaid: 100,
  currency: "XOF",
  locale: "fr",
  startedAt: null,
  expiresAt: null,
  completedAt: null,
  offlinePaymentReference: null,
  offlinePaymentAmount: null,
  refusalReason: null,
  manualEnrollmentNote: null,
  enrolledByUserId: null,
  createdAt: new Date("2026-01-01"),
  lastInactivityReminderAt: null,
  ...over,
});

describe("EnrollmentPrismaRepository", () => {
  const delegate = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
    groupBy: jest.fn(),
    updateMany: jest.fn(),
  };
  const repo = new EnrollmentPrismaRepository({ enrollment: delegate } as never);

  beforeEach(() => jest.resetAllMocks());

  it("findById mappe vers le domaine ou renvoie null", async () => {
    delegate.findUnique.mockResolvedValueOnce(record());
    const found = await repo.findById("e1");
    expect(delegate.findUnique).toHaveBeenCalledWith({ where: { id: "e1" } });
    expect(found?.id).toBe("e1");
    expect(found?.status).toBe("ACTIVE");
    delegate.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("x")).toBeNull();
  });

  it("findByUserAndCourse utilise la clé composite", async () => {
    delegate.findUnique.mockResolvedValueOnce(record());
    expect((await repo.findByUserAndCourse("u1", "c1"))?.courseId).toBe("c1");
    expect(delegate.findUnique).toHaveBeenCalledWith({
      where: { userId_courseId: { userId: "u1", courseId: "c1" } },
    });
    delegate.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findByUserAndCourse("u1", "c2")).toBeNull();
  });

  it("listByUser filtre par utilisateur, tri décroissant", async () => {
    delegate.findMany.mockResolvedValue([record(), record({ id: "e2" })]);
    const list = await repo.listByUser("u1");
    expect(delegate.findMany).toHaveBeenCalledWith({
      where: { userId: "u1" },
      orderBy: { createdAt: "desc" },
    });
    expect(list.map((e) => e.id)).toEqual(["e1", "e2"]);
  });

  it("listByCourse transmet le statut optionnel", async () => {
    delegate.findMany.mockResolvedValue([]);
    await repo.listByCourse("c1", "ACTIVE" as never);
    expect(delegate.findMany).toHaveBeenCalledWith({
      where: { courseId: "c1", status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
    });
    await repo.listByCourse("c1");
    expect(delegate.findMany).toHaveBeenLastCalledWith({
      where: { courseId: "c1", status: undefined },
      orderBy: { createdAt: "desc" },
    });
  });

  it("create persiste les champs fournis", async () => {
    delegate.create.mockResolvedValue(record({ status: "PENDING_PAYMENT" }));
    const created = await repo.create({
      userId: "u1",
      courseId: "c1",
      status: "PENDING_PAYMENT",
      pricePaid: 100,
      currency: "XOF",
      locale: "fr",
    } as never);
    expect(delegate.create).toHaveBeenCalledWith({
      data: {
        userId: "u1",
        courseId: "c1",
        status: "PENDING_PAYMENT",
        pricePaid: 100,
        currency: "XOF",
        locale: "fr",
      },
    });
    expect(created.status).toBe("PENDING_PAYMENT");
  });

  it("save met à jour via le snapshot", async () => {
    delegate.findUnique.mockResolvedValue(record({ refusalReason: "r" }));
    const enrollment = (await repo.findById("e1"))!;
    await repo.save(enrollment);
    const arg = delegate.update.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "e1" });
    expect(arg.data.status).toBe("ACTIVE");
    expect(arg.data.refusalReason).toBe("r");
    expect(Object.keys(arg.data)).toEqual(
      expect.arrayContaining([
        "startedAt",
        "expiresAt",
        "completedAt",
        "offlinePaymentReference",
        "enrolledByUserId",
      ]),
    );
  });

  it("countActiveByCourse compte les inscriptions ACTIVE", async () => {
    delegate.count.mockResolvedValue(4);
    expect(await repo.countActiveByCourse("c1")).toBe(4);
    expect(delegate.count).toHaveBeenCalledWith({ where: { courseId: "c1", status: "ACTIVE" } });
  });

  it("countStudentsByCourses : une requête groupée, accès actif ou terminé seulement", async () => {
    delegate.groupBy.mockResolvedValue([{ courseId: "c1", _count: { _all: 3 } }]);
    const counts = await repo.countStudentsByCourses(["c1", "c2"]);
    expect(delegate.groupBy).toHaveBeenCalledTimes(1);
    expect(delegate.groupBy).toHaveBeenCalledWith({
      by: ["courseId"],
      where: { courseId: { in: ["c1", "c2"] }, status: { in: ["ACTIVE", "COMPLETED"] } },
      _count: { _all: true },
    });
    expect(counts.get("c1")).toBe(3);
    expect(counts.has("c2")).toBe(false);
  });

  it("countStudentsByCourses : liste vide sans requête", async () => {
    expect((await repo.countStudentsByCourses([])).size).toBe(0);
    expect(delegate.groupBy).not.toHaveBeenCalled();
  });

  it("listExpiredButStillActive filtre sur expiresAt < now", async () => {
    const now = new Date();
    delegate.findMany.mockResolvedValue([record()]);
    const list = await repo.listExpiredButStillActive(now);
    expect(delegate.findMany).toHaveBeenCalledWith({
      where: { status: "ACTIVE", expiresAt: { lt: now } },
    });
    expect(list).toHaveLength(1);
  });

  it("listInactivityCandidates construit la requête et calcule lastActivityAt", async () => {
    const since = new Date("2026-02-01");
    const remindedBefore = new Date("2026-01-20");
    const now = new Date("2026-03-01");
    const progressDate = new Date("2026-01-15");
    const startedAt = new Date("2026-01-10");
    const createdAt = new Date("2026-01-01");
    delegate.findMany.mockResolvedValue([
      record({ id: "a", progress: [{ updatedAt: progressDate }], startedAt, createdAt }),
      record({ id: "b", progress: [], startedAt, createdAt }),
      record({
        id: "c",
        progress: [],
        startedAt: null,
        createdAt,
        lastInactivityReminderAt: remindedBefore,
      }),
    ]);
    const res = await repo.listInactivityCandidates(since, remindedBefore, now, 50);
    const arg = delegate.findMany.mock.calls[0][0];
    expect(arg.where.status).toBe("ACTIVE");
    expect(arg.where.createdAt).toEqual({ lte: since });
    expect(arg.where.AND).toHaveLength(3);
    expect(arg.where.progress).toEqual({ none: { updatedAt: { gt: since } } });
    expect(arg.take).toBe(50);
    expect(arg.orderBy).toEqual({ createdAt: "asc" });
    expect(res.map((r) => r.lastActivityAt)).toEqual([progressDate, startedAt, createdAt]);
    expect(res[2]!.lastReminderAt).toBe(remindedBefore);
    expect(res[0]!.enrollmentId).toBe("a");
  });

  it("claimInactivityReminder réserve de façon conditionnelle", async () => {
    const at = new Date();
    delegate.updateMany.mockResolvedValueOnce({ count: 1 });
    expect(await repo.claimInactivityReminder("e1", at, null)).toBe(true);
    expect(delegate.updateMany).toHaveBeenCalledWith({
      where: { id: "e1", status: "ACTIVE", lastInactivityReminderAt: null },
      data: { lastInactivityReminderAt: at },
    });
    delegate.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await repo.claimInactivityReminder("e1", at, null)).toBe(false);
  });
});
