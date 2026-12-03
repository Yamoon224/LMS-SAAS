import { LiveSessionPrismaRepository } from "./live-session.prisma-repository";

const record = (over: Record<string, unknown> = {}) => ({
  id: "s1",
  tenantId: "t1",
  courseId: "c1",
  moduleId: null,
  title: "Live",
  startAt: new Date("2026-06-01T10:00:00Z"),
  durationMinutes: 60,
  timezone: "UTC",
  status: "SCHEDULED",
  meetLink: null,
  googleEventId: null,
  capacity: null,
  replayUrl: null,
  createdAt: new Date("2026-05-01"),
  reminderDayBeforeSentAt: null,
  reminderHourBeforeSentAt: null,
  ...over,
});

describe("LiveSessionPrismaRepository", () => {
  const delegate = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  };
  const attendance = { count: jest.fn() };
  const repo = new LiveSessionPrismaRepository({ liveSession: delegate, attendance } as never);
  beforeEach(() => jest.resetAllMocks());

  it("findById", async () => {
    delegate.findUnique.mockResolvedValueOnce(record());
    expect((await repo.findById("s1"))?.title).toBe("Live");
    expect(delegate.findUnique).toHaveBeenCalledWith({ where: { id: "s1" } });
    delegate.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("zz")).toBeNull();
  });

  it("listByCourse et listByModule trient par date de début", async () => {
    delegate.findMany.mockResolvedValue([record()]);
    expect(await repo.listByCourse("c1")).toHaveLength(1);
    expect(delegate.findMany).toHaveBeenLastCalledWith({
      where: { courseId: "c1" },
      orderBy: { startAt: "asc" },
    });
    expect(await repo.listByTenant("t1")).toHaveLength(1);
    expect(delegate.findMany).toHaveBeenLastCalledWith({ where: { tenantId: "t1" }, orderBy: { startAt: "desc" } });
    expect(await repo.listByModule("m1")).toHaveLength(1);
    expect(delegate.findMany).toHaveBeenLastCalledWith({
      where: { moduleId: "m1" },
      orderBy: { startAt: "asc" },
    });
  });

  describe("listUpcomingByCourses", () => {
    const from = new Date("2026-06-01T11:00:00Z");

    it("renvoie [] sans interroger la base si aucune formation", async () => {
      expect(await repo.listUpcomingByCourses([], from, 5)).toEqual([]);
      expect(delegate.findMany).not.toHaveBeenCalled();
    });

    it("borne basse 12h, sur-échantillonne x3, filtre les sessions terminées et limite", async () => {
      delegate.findMany.mockResolvedValue([
        record({ id: "old", startAt: new Date("2026-06-01T09:00:00Z"), durationMinutes: 30 }),
        record({ id: "run", startAt: new Date("2026-06-01T10:30:00Z"), durationMinutes: 60 }),
        record({ id: "next", startAt: new Date("2026-06-02T10:00:00Z") }),
      ]);
      const res = await repo.listUpcomingByCourses(["c1"], from, 1);
      const arg = delegate.findMany.mock.calls[0][0];
      expect(arg.where.courseId).toEqual({ in: ["c1"] });
      expect(arg.where.status).toEqual({ in: ["SCHEDULED", "IN_PROGRESS"] });
      expect(arg.where.startAt.gte).toEqual(new Date("2026-05-31T23:00:00Z"));
      expect(arg.take).toBe(3);
      expect(arg.orderBy).toEqual({ startAt: "asc" });
      expect(res.map((s) => s.id)).toEqual(["run"]);
    });

    it("garantit au moins take = 3 même avec limit 0", async () => {
      delegate.findMany.mockResolvedValue([]);
      await repo.listUpcomingByCourses(["c1"], from, 0);
      expect(delegate.findMany.mock.calls[0][0].take).toBe(3);
    });
  });

  it("listScheduledStartingBefore", async () => {
    const cutoff = new Date();
    delegate.findMany.mockResolvedValue([record()]);
    expect(await repo.listScheduledStartingBefore(cutoff)).toHaveLength(1);
    expect(delegate.findMany).toHaveBeenCalledWith({
      where: { status: "SCHEDULED", startAt: { lte: cutoff } },
    });
  });

  it("listInProgressEndingBefore filtre sur la fin calculée", async () => {
    delegate.findMany.mockResolvedValue([
      record({ id: "ended", status: "IN_PROGRESS", startAt: new Date("2026-06-01T08:00:00Z") }),
      record({ id: "going", status: "IN_PROGRESS", startAt: new Date("2026-06-01T10:00:00Z") }),
    ]);
    const res = await repo.listInProgressEndingBefore(new Date("2026-06-01T10:00:00Z"));
    expect(delegate.findMany).toHaveBeenCalledWith({ where: { status: "IN_PROGRESS" } });
    expect(res.map((s) => s.id)).toEqual(["ended"]);
  });

  it("listReminderCandidates borne à 24 h et expose l'état des rappels", async () => {
    const now = new Date("2026-06-01T00:00:00Z");
    delegate.findMany.mockResolvedValue([
      record({ id: "a", reminderDayBeforeSentAt: new Date() }),
      record({ id: "b", reminderHourBeforeSentAt: new Date() }),
    ]);
    const res = await repo.listReminderCandidates(now);
    const arg = delegate.findMany.mock.calls[0][0];
    expect(arg.where.status).toBe("SCHEDULED");
    expect(arg.where.startAt).toEqual({ gt: now, lte: new Date("2026-06-02T00:00:00Z") });
    expect(arg.where.OR).toEqual([
      { reminderDayBeforeSentAt: null },
      { reminderHourBeforeSentAt: null },
    ]);
    expect(arg.orderBy).toEqual({ startAt: "asc" });
    expect(res.map((r) => [r.session.id, r.dayBeforeSent, r.hourBeforeSent])).toEqual([
      ["a", true, false],
      ["b", false, true],
    ]);
  });

  it("claimReminder réserve conditionnellement chaque type de rappel", async () => {
    const now = new Date();
    delegate.updateMany.mockResolvedValueOnce({ count: 1 });
    expect(await repo.claimReminder("s1", "DAY_BEFORE", now)).toBe(true);
    expect(delegate.updateMany).toHaveBeenLastCalledWith({
      where: { id: "s1", status: "SCHEDULED", reminderDayBeforeSentAt: null },
      data: { reminderDayBeforeSentAt: now },
    });
    delegate.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await repo.claimReminder("s1", "HOUR_BEFORE", now)).toBe(false);
    expect(delegate.updateMany).toHaveBeenLastCalledWith({
      where: { id: "s1", status: "SCHEDULED", reminderHourBeforeSentAt: null },
      data: { reminderHourBeforeSentAt: now },
    });
  });

  it("create transmet le tenantId et les champs", async () => {
    const startAt = new Date();
    delegate.create.mockResolvedValue(record());
    await repo.create({
      tenantId: "t1",
      courseId: "c1",
      moduleId: "m1",
      title: "Live",
      startAt,
      durationMinutes: 60,
      timezone: "UTC",
      capacity: 10,
    } as never);
    expect(delegate.create).toHaveBeenCalledWith({
      data: {
        tenantId: "t1",
        courseId: "c1",
        moduleId: "m1",
        title: "Live",
        startAt,
        durationMinutes: 60,
        timezone: "UTC",
        capacity: 10,
      },
    });
  });

  it("save persiste statut, lien, événement Google et replay", async () => {
    delegate.findUnique.mockResolvedValue(
      record({ meetLink: "https://meet", googleEventId: "g1", replayUrl: "https://r" }),
    );
    await repo.save((await repo.findById("s1"))!);
    expect(delegate.update).toHaveBeenCalledWith({
      where: { id: "s1" },
      data: { status: "SCHEDULED", meetLink: "https://meet", googleEventId: "g1", replayUrl: "https://r" },
    });
  });

  it("countRegistrations compte les présences de la session", async () => {
    attendance.count.mockResolvedValue(7);
    expect(await repo.countRegistrations("s1")).toBe(7);
    expect(attendance.count).toHaveBeenCalledWith({ where: { liveSessionId: "s1" } });
  });
});
