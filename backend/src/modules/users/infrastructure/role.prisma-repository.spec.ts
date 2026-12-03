import { RolePrismaRepository } from "./role.prisma-repository";

function build() {
  const prisma = {
    role: { create: jest.fn(), findUnique: jest.fn(), findMany: jest.fn() },
    permission: { upsert: jest.fn() },
  };
  return { prisma, repo: new RolePrismaRepository(prisma as never) };
}
const rec = { id: "r1", tenantId: "t1", name: "Gestionnaire", scope: "TENANT", isDefault: false };

describe("RolePrismaRepository", () => {
  it("create tenant : scope TENANT et permissions creees a la volee", async () => {
    const { prisma, repo } = build();
    prisma.permission.upsert.mockResolvedValueOnce({ id: "p1" }).mockResolvedValueOnce({ id: "p2" });
    prisma.role.create.mockResolvedValue(rec);
    const out = await repo.create({ tenantId: "t1", name: "Gestionnaire", isDefault: false, permissionCodes: ["a.b", "c.d"] });
    expect(prisma.permission.upsert).toHaveBeenCalledWith({
      where: { code: "a.b" },
      update: {},
      create: { code: "a.b", scope: "TENANT", description: "a.b" },
    });
    expect(prisma.role.create).toHaveBeenCalledWith({
      data: {
        tenantId: "t1",
        scope: "TENANT",
        name: "Gestionnaire",
        isDefault: false,
        permissions: { create: [{ permissionId: "p1" }, { permissionId: "p2" }] },
      },
    });
    expect(out).toEqual({ id: "r1", tenantId: "t1", name: "Gestionnaire" });
  });

  it("create plateforme : scope PLATFORM", async () => {
    const { prisma, repo } = build();
    prisma.permission.upsert.mockResolvedValue({ id: "p" });
    prisma.role.create.mockResolvedValue({ ...rec, tenantId: null });
    await repo.create({ tenantId: null, name: "Admin", isDefault: true, permissionCodes: ["x"] });
    expect(prisma.permission.upsert).toHaveBeenCalledWith(expect.objectContaining({ create: { code: "x", scope: "PLATFORM", description: "x" } }));
    expect(prisma.role.create.mock.calls[0][0].data.scope).toBe("PLATFORM");
  });

  it("findByTenantAndName utilise la cle composite", async () => {
    const { prisma, repo } = build();
    prisma.role.findUnique.mockResolvedValueOnce(rec).mockResolvedValueOnce(null);
    await expect(repo.findByTenantAndName("t1", "Gestionnaire")).resolves.toEqual({ id: "r1", tenantId: "t1", name: "Gestionnaire" });
    expect(prisma.role.findUnique).toHaveBeenCalledWith({ where: { tenantId_name: { tenantId: "t1", name: "Gestionnaire" } } });
    await expect(repo.findByTenantAndName("t1", "zz")).resolves.toBeNull();
  });

  it("listByTenant filtre par tenant", async () => {
    const { prisma, repo } = build();
    prisma.role.findMany.mockResolvedValue([rec]);
    await expect(repo.listByTenant("t1")).resolves.toEqual([{ id: "r1", tenantId: "t1", name: "Gestionnaire" }]);
    expect(prisma.role.findMany).toHaveBeenCalledWith({ where: { tenantId: "t1" } });
  });

  it("findByIds court-circuite la liste vide", async () => {
    const { prisma, repo } = build();
    await expect(repo.findByIds([])).resolves.toEqual([]);
    expect(prisma.role.findMany).not.toHaveBeenCalled();
    prisma.role.findMany.mockResolvedValue([rec]);
    await expect(repo.findByIds(["r1"])).resolves.toHaveLength(1);
    expect(prisma.role.findMany).toHaveBeenCalledWith({ where: { id: { in: ["r1"] } } });
  });
});
