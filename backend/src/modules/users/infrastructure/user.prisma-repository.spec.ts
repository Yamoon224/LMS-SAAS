import { UserStatus } from "../domain/user-status";

import { UserPrismaRepository } from "./user.prisma-repository";

const row = (over: Record<string, unknown> = {}) => ({
  id: "u1",
  tenantId: "t1",
  type: "COMPANY_USER",
  email: "a@x.io",
  firstName: "A",
  lastName: "B",
  phone: null,
  locale: "fr",
  status: "ACTIVE",
  createdAt: new Date("2026-01-01"),
  passwordHash: "secret-hash",
  roles: [{ roleId: "r1" }, { roleId: "r2" }],
  ...over,
});

function build() {
  const prisma = {
    user: { findUnique: jest.fn(), findFirst: jest.fn(), count: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn() },
    userRole: { deleteMany: jest.fn().mockReturnValue("del"), createMany: jest.fn().mockReturnValue("create") },
    $transaction: jest.fn().mockResolvedValue(undefined),
  };
  return { prisma, repo: new UserPrismaRepository(prisma as never) };
}

describe("UserPrismaRepository", () => {
  it("findById mappe vers le domaine sans exposer le hash", async () => {
    const { prisma, repo } = build();
    prisma.user.findUnique.mockResolvedValue(row());
    const user = await repo.findById("u1");
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: "u1" }, include: { roles: { select: { roleId: true } } } });
    expect(user?.id).toBe("u1");
    expect(user?.roleIds).toEqual(["r1", "r2"]);
    expect(user?.status).toBe(UserStatus.ACTIVE);
    expect(JSON.stringify(user)).not.toContain("secret-hash");
  });

  it("findById renvoie null si introuvable", async () => {
    const { prisma, repo } = build();
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(repo.findById("zz")).resolves.toBeNull();
  });

  it("findByEmailInTenant filtre par tenant et email", async () => {
    const { prisma, repo } = build();
    prisma.user.findFirst.mockResolvedValueOnce(row());
    await expect(repo.findByEmailInTenant("t1", "a@x.io")).resolves.not.toBeNull();
    expect(prisma.user.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { tenantId: "t1", email: "a@x.io" } }));
    prisma.user.findFirst.mockResolvedValueOnce(null);
    await expect(repo.findByEmailInTenant(null, "b@x.io")).resolves.toBeNull();
    expect(prisma.user.findFirst).toHaveBeenLastCalledWith(expect.objectContaining({ where: { tenantId: null, email: "b@x.io" } }));
  });

  it("existsByEmailInTenant", async () => {
    const { prisma, repo } = build();
    prisma.user.count.mockResolvedValueOnce(1).mockResolvedValueOnce(0);
    await expect(repo.existsByEmailInTenant("t1", "a")).resolves.toBe(true);
    await expect(repo.existsByEmailInTenant("t1", "a")).resolves.toBe(false);
    expect(prisma.user.count).toHaveBeenCalledWith({ where: { tenantId: "t1", email: "a" } });
  });

  it("create sans mot de passe : INVITED, sans hash", async () => {
    const { prisma, repo } = build();
    prisma.user.create.mockResolvedValue(row({ status: "INVITED" }));
    await repo.create({
      tenantId: "t1", type: "COMPANY_USER", email: "e", firstName: "f", lastName: "l", phone: null, locale: "fr", roleIds: ["r1"],
    } as never);
    const data = prisma.user.create.mock.calls[0][0].data;
    expect(data.status).toBe("INVITED");
    expect(data.passwordHash).toBeUndefined();
    expect(data.tenantId).toBe("t1");
    expect(data.roles).toEqual({ create: [{ roleId: "r1" }] });
  });

  it("create avec mot de passe : ACTIVE, e-mail verifie", async () => {
    const { prisma, repo } = build();
    prisma.user.create.mockResolvedValue(row());
    await repo.create({
      tenantId: null, type: "PLATFORM_ADMIN", email: "e", firstName: "f", lastName: "l", phone: null, locale: "fr", roleIds: [], passwordHash: "h",
    } as never);
    const data = prisma.user.create.mock.calls[0][0].data;
    expect(data.status).toBe("ACTIVE");
    expect(data.passwordHash).toBe("h");
    expect(data.emailVerifiedAt).toBeInstanceOf(Date);
  });

  it("updateStatus / updateProfile / setPasswordHash ciblent l'utilisateur", async () => {
    const { prisma, repo } = build();
    await repo.updateStatus("u1", UserStatus.SUSPENDED);
    await repo.updateProfile("u1", { firstName: "N", lastName: "M", phone: "1", locale: "en" });
    await repo.setPasswordHash("u1", "h");
    expect(prisma.user.update).toHaveBeenNthCalledWith(1, { where: { id: "u1" }, data: { status: UserStatus.SUSPENDED } });
    expect(prisma.user.update).toHaveBeenNthCalledWith(2, {
      where: { id: "u1" },
      data: { firstName: "N", lastName: "M", phone: "1", locale: "en" },
    });
    expect(prisma.user.update).toHaveBeenNthCalledWith(3, { where: { id: "u1" }, data: { passwordHash: "h" } });
  });

  it("assignRoles remplace les roles dans une transaction", async () => {
    const { prisma, repo } = build();
    await repo.assignRoles("u1", ["a", "b"]);
    expect(prisma.userRole.deleteMany).toHaveBeenCalledWith({ where: { userId: "u1" } });
    expect(prisma.userRole.createMany).toHaveBeenCalledWith({ data: [{ userId: "u1", roleId: "a" }, { userId: "u1", roleId: "b" }] });
    expect(prisma.$transaction).toHaveBeenCalledWith(["del", "create"]);
  });

  it("listByTenant filtre par tenant, tri recent d'abord", async () => {
    const { prisma, repo } = build();
    prisma.user.findMany.mockResolvedValue([row(), row({ id: "u2" })]);
    const users = await repo.listByTenant("t1");
    expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { tenantId: "t1" }, orderBy: { createdAt: "desc" } }));
    expect(users.map((u) => u.id)).toEqual(["u1", "u2"]);
  });

  it("findManyByIds dedoublonne et court-circuite la liste vide", async () => {
    const { prisma, repo } = build();
    await expect(repo.findManyByIds([])).resolves.toEqual([]);
    expect(prisma.user.findMany).not.toHaveBeenCalled();
    prisma.user.findMany.mockResolvedValue([row()]);
    await expect(repo.findManyByIds(["u1", "u1"])).resolves.toHaveLength(1);
    expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { id: { in: ["u1"] } } }));
  });
});
