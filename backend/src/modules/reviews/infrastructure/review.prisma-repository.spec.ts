import { ReviewPrismaRepository } from "./review.prisma-repository";

const rec = (over: Record<string, unknown> = {}) => ({
  id: "r1",
  tenantId: "t1",
  courseId: "c1",
  userId: "u1",
  rating: 4,
  comment: "ok",
  createdAt: new Date(0),
  updatedAt: new Date(0),
  ...over,
});

describe("ReviewPrismaRepository", () => {
  const d = {
    upsert: jest.fn(),
    findUnique: jest.fn(),
    deleteMany: jest.fn(),
    findMany: jest.fn(),
    groupBy: jest.fn(),
  };
  const repo = new ReviewPrismaRepository({ courseReview: d } as never);
  beforeEach(() => jest.resetAllMocks());

  it("upsert : clé composite courseId_userId", async () => {
    d.upsert.mockResolvedValue(rec());
    const data = { tenantId: "t1", courseId: "c1", userId: "u1", rating: 4, comment: "ok" };
    expect((await repo.upsert(data)).rating).toBe(4);
    expect(d.upsert).toHaveBeenCalledWith({
      where: { courseId_userId: { courseId: "c1", userId: "u1" } },
      create: data,
      update: { rating: 4, comment: "ok" },
    });
  });

  it("findByCourseAndUser / findById : null si absent", async () => {
    d.findUnique
      .mockResolvedValueOnce(rec())
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(rec())
      .mockResolvedValueOnce(null);
    expect((await repo.findByCourseAndUser("c1", "u1"))?.id).toBe("r1");
    expect(await repo.findByCourseAndUser("c1", "u2")).toBeNull();
    expect((await repo.findById("r1"))?.id).toBe("r1");
    expect(await repo.findById("zz")).toBeNull();
  });

  it("deleteByCourseAndUser : vrai si supprimé ; deleteById", async () => {
    d.deleteMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect(await repo.deleteByCourseAndUser("c1", "u1")).toBe(true);
    expect(await repo.deleteByCourseAndUser("c1", "u1")).toBe(false);
    d.deleteMany.mockResolvedValueOnce({ count: 1 });
    await repo.deleteById("r1");
    expect(d.deleteMany).toHaveBeenLastCalledWith({ where: { id: "r1" } });
  });

  it("listByCourse filtre par tenant, pagine et expose prénom/nom seulement", async () => {
    d.findMany.mockResolvedValue([rec({ user: { firstName: "Awa", lastName: "Diallo" } })]);
    const list = await repo.listByCourse("t1", "c1", { skip: 10, take: 5 });
    expect(d.findMany.mock.calls[0][0]).toMatchObject({ where: { tenantId: "t1", courseId: "c1" }, skip: 10, take: 5 });
    expect(list[0]).toMatchObject({ authorFirstName: "Awa", authorLastName: "Diallo" });
  });

  it("countByRating", async () => {
    d.groupBy.mockResolvedValue([{ rating: 5, _count: { _all: 2 } }]);
    expect((await repo.countByRating("t1", "c1")).get(5)).toBe(2);
  });

  it("summaries : vide sans appel, moyenne arrondie", async () => {
    expect((await repo.summaries([])).size).toBe(0);
    expect(d.groupBy).not.toHaveBeenCalled();
    d.groupBy.mockResolvedValue([
      { courseId: "c1", _avg: { rating: 4.26 }, _count: { _all: 3 } },
      { courseId: "c2", _avg: { rating: null }, _count: { _all: 0 } },
    ]);
    const map = await repo.summaries(["c1", "c2"]);
    expect(map.get("c1")).toEqual({ average: 4.3, count: 3 });
    expect(map.has("c2")).toBe(false);
  });
});
