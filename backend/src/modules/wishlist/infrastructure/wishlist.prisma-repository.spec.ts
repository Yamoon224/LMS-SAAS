import { WishlistPrismaRepository } from "./wishlist.prisma-repository";

describe("WishlistPrismaRepository", () => {
  const delegate = { upsert: jest.fn(), deleteMany: jest.fn(), findMany: jest.fn() };
  const repo = new WishlistPrismaRepository({ wishlistItem: delegate } as never);
  beforeEach(() => jest.resetAllMocks());

  it("add est un upsert idempotent", async () => {
    await repo.add("u1", "c1", "t1");
    expect(delegate.upsert).toHaveBeenCalledWith({
      where: { userId_courseId: { userId: "u1", courseId: "c1" } },
      create: { userId: "u1", courseId: "c1", tenantId: "t1" },
      update: {},
    });
  });

  it("remove filtre par utilisateur, formation et tenant", async () => {
    await repo.remove("u1", "c1", "t1");
    expect(delegate.deleteMany).toHaveBeenCalledWith({ where: { userId: "u1", courseId: "c1", tenantId: "t1" } });
  });

  it("listByUser trie du plus récent au plus ancien, avec ou sans tenant", async () => {
    const createdAt = new Date();
    delegate.findMany.mockResolvedValue([{ courseId: "c1", createdAt }]);
    expect(await repo.listByUser("u1", "t1")).toEqual([{ courseId: "c1", createdAt }]);
    expect(delegate.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({ where: { userId: "u1", tenantId: "t1" }, orderBy: { createdAt: "desc" } }),
    );
    await repo.listByUser("u1");
    expect(delegate.findMany).toHaveBeenLastCalledWith(expect.objectContaining({ where: { userId: "u1" } }));
  });
});
