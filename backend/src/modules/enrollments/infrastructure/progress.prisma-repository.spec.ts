import { ProgressPrismaRepository } from "./progress.prisma-repository";

const record = (over: Record<string, unknown> = {}) => ({
  id: "p1",
  enrollmentId: "e1",
  lessonId: "l1",
  state: "NOT_STARTED",
  watchedPercent: 0,
  opened: false,
  startedAt: null,
  completedAt: null,
  ...over,
});

describe("ProgressPrismaRepository", () => {
  const delegate = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    deleteMany: jest.fn(),
  };
  const repo = new ProgressPrismaRepository({ progress: delegate } as never);
  beforeEach(() => jest.resetAllMocks());

  it("findByEnrollmentAndLesson : clé composite, null si absent", async () => {
    delegate.findUnique.mockResolvedValueOnce(record());
    expect((await repo.findByEnrollmentAndLesson("e1", "l1"))?.lessonId).toBe("l1");
    expect(delegate.findUnique).toHaveBeenCalledWith({
      where: { enrollmentId_lessonId: { enrollmentId: "e1", lessonId: "l1" } },
    });
    delegate.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findByEnrollmentAndLesson("e1", "l2")).toBeNull();
  });

  it("listByEnrollment filtre par inscription", async () => {
    delegate.findMany.mockResolvedValue([record(), record({ id: "p2", lessonId: "l2" })]);
    const list = await repo.listByEnrollment("e1");
    expect(delegate.findMany).toHaveBeenCalledWith({ where: { enrollmentId: "e1" } });
    expect(list.map((p) => p.lessonId)).toEqual(["l1", "l2"]);
  });

  it("listActivityByEnrollments : une requête pour toutes les inscriptions, plus récentes d'abord", async () => {
    const at = new Date("2026-03-01");
    delegate.findMany.mockResolvedValue([record({ updatedAt: at }), record({ id: "p2", enrollmentId: "e2", updatedAt: at })]);
    const list = await repo.listActivityByEnrollments(["e1", "e2"]);
    expect(delegate.findMany).toHaveBeenCalledTimes(1);
    expect(delegate.findMany).toHaveBeenCalledWith({
      where: { enrollmentId: { in: ["e1", "e2"] } },
      orderBy: { updatedAt: "desc" },
    });
    expect(list.map((item) => [item.enrollmentId, item.progress.lessonId, item.updatedAt])).toEqual([
      ["e1", "l1", at],
      ["e2", "l1", at],
    ]);
  });

  it("listActivityByEnrollments : liste vide sans requête", async () => {
    expect(await repo.listActivityByEnrollments([])).toEqual([]);
    expect(delegate.findMany).not.toHaveBeenCalled();
  });

  it("create initialise NOT_STARTED", async () => {
    delegate.create.mockResolvedValue(record());
    const p = await repo.create("e1", "l1");
    expect(delegate.create).toHaveBeenCalledWith({
      data: { enrollmentId: "e1", lessonId: "l1", state: "NOT_STARTED" },
    });
    expect(p.state).toBe("NOT_STARTED");
  });

  it("save persiste le snapshot", async () => {
    delegate.findUnique.mockResolvedValue(
      record({ state: "IN_PROGRESS", watchedPercent: 40, opened: true }),
    );
    const progress = (await repo.findByEnrollmentAndLesson("e1", "l1"))!;
    await repo.save(progress);
    expect(delegate.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: {
        state: "IN_PROGRESS",
        watchedPercent: 40,
        opened: true,
        startedAt: null,
        completedAt: null,
      },
    });
  });

  it("deleteAllForEnrollment supprime uniquement l'inscription visée", async () => {
    await repo.deleteAllForEnrollment("e1");
    expect(delegate.deleteMany).toHaveBeenCalledWith({ where: { enrollmentId: "e1" } });
  });
});
