import { AttendancePrismaRepository } from "./attendance.prisma-repository";

const record = (over: Record<string, unknown> = {}) => ({
  id: "a1",
  liveSessionId: "s1",
  userId: "u1",
  joinedAt: null,
  leftAt: null,
  attended: false,
  markedManually: false,
  markedById: null,
  markedAt: null,
  ...over,
});

describe("AttendancePrismaRepository", () => {
  const delegate = { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() };
  const repo = new AttendancePrismaRepository({ attendance: delegate } as never);
  beforeEach(() => jest.resetAllMocks());

  it("findByLiveSessionAndUser : clé composite, null si absent", async () => {
    delegate.findUnique.mockResolvedValueOnce(record());
    expect((await repo.findByLiveSessionAndUser("s1", "u1"))?.userId).toBe("u1");
    expect(delegate.findUnique).toHaveBeenCalledWith({
      where: { liveSessionId_userId: { liveSessionId: "s1", userId: "u1" } },
    });
    delegate.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findByLiveSessionAndUser("s1", "u2")).toBeNull();
  });

  it("listByLiveSession filtre par session", async () => {
    delegate.findMany.mockResolvedValue([record(), record({ id: "a2", userId: "u2" })]);
    const list = await repo.listByLiveSession("s1");
    expect(delegate.findMany).toHaveBeenCalledWith({ where: { liveSessionId: "s1" } });
    expect(list).toHaveLength(2);
  });

  it("listAttendedByUserAndModule filtre via la session du module", async () => {
    delegate.findMany.mockResolvedValue([record()]);
    const list = await repo.listAttendedByUserAndModule("u1", "m1");
    expect(delegate.findMany).toHaveBeenCalledWith({
      where: { userId: "u1", liveSession: { moduleId: "m1" } },
    });
    expect(list).toHaveLength(1);
  });

  it("register crée l'inscription", async () => {
    delegate.create.mockResolvedValue(record());
    const a = await repo.register("s1", "u1");
    expect(delegate.create).toHaveBeenCalledWith({ data: { liveSessionId: "s1", userId: "u1" } });
    expect(a.liveSessionId).toBe("s1");
  });

  it("save persiste le snapshot avec valeurs par défaut du pointage manuel", async () => {
    delegate.findUnique.mockResolvedValue(record({ attended: true }));
    const attendance = (await repo.findByLiveSessionAndUser("s1", "u1"))!;
    await repo.save(attendance);
    expect(delegate.update).toHaveBeenCalledWith({
      where: { id: "a1" },
      data: {
        joinedAt: null,
        leftAt: null,
        attended: true,
        markedManually: false,
        markedById: null,
        markedAt: null,
      },
    });
  });

  it("save conserve un pointage manuel audité", async () => {
    const markedAt = new Date("2026-01-01");
    delegate.findUnique.mockResolvedValue(
      record({ attended: true, markedManually: true, markedById: "admin", markedAt }),
    );
    const attendance = (await repo.findByLiveSessionAndUser("s1", "u1"))!;
    await repo.save(attendance);
    expect(delegate.update.mock.calls[0][0].data).toMatchObject({
      markedManually: true,
      markedById: "admin",
      markedAt,
    });
  });
});
