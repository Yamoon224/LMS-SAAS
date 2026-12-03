import { AuditEntryPrismaRepository } from "./audit-entry.prisma-repository";

const row = {
  id: "e1",
  tenantId: "t1",
  actorId: "a1",
  action: "x.y",
  objectType: "T",
  objectId: "o1",
  before: { a: 1 },
  after: { a: 2 },
  ipAddress: "1.1.1.1",
  userAgent: "ua",
  createdAt: new Date("2026-01-01"),
};

function build() {
  const prisma = { auditLog: { create: jest.fn(), findMany: jest.fn(), count: jest.fn() } };
  return { prisma, repo: new AuditEntryPrismaRepository(prisma as never) };
}

describe("AuditEntryPrismaRepository", () => {
  it("create persiste toutes les donnees et renvoie l'entite", async () => {
    const { prisma, repo } = build();
    prisma.auditLog.create.mockResolvedValue(row);
    const entry = await repo.create({
      tenantId: "t1", actorId: "a1", action: "x.y", objectType: "T", objectId: "o1", before: { a: 1 }, after: { a: 2 }, ipAddress: "1.1.1.1", userAgent: "ua",
    } as never);
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: {
        tenantId: "t1", actorId: "a1", action: "x.y", objectType: "T", objectId: "o1", before: { a: 1 }, after: { a: 2 }, ipAddress: "1.1.1.1", userAgent: "ua",
      },
    });
    expect(entry.id).toBe("e1");
    expect(entry.tenantId).toBe("t1");
    expect(entry.action).toBe("x.y");
  });

  it("list filtre par tenant, pagine et trie du plus recent", async () => {
    const { prisma, repo } = build();
    prisma.auditLog.findMany.mockResolvedValue([row]);
    const out = await repo.list({ tenantId: "t1", actorId: "a1", objectType: "T", objectId: "o1", action: "x.y" }, { take: 10, skip: 20 });
    expect(prisma.auditLog.findMany).toHaveBeenCalledWith({
      where: { tenantId: "t1", actorId: "a1", objectType: "T", objectId: "o1", action: "x.y", createdAt: undefined },
      orderBy: { createdAt: "desc" },
      take: 10,
      skip: 20,
    });
    expect(out).toHaveLength(1);
    expect(out[0]!.id).toBe("e1");
  });

  it("n'applique aucun filtre tenant quand tenantId est absent (journal plateforme)", async () => {
    const { prisma, repo } = build();
    prisma.auditLog.findMany.mockResolvedValue([]);
    await repo.list({}, { take: 50, skip: 0 });
    expect(prisma.auditLog.findMany.mock.calls[0][0].where.tenantId).toBeUndefined();
  });

  it("filtre explicitement les entrees plateforme avec tenantId null", async () => {
    const { prisma, repo } = build();
    prisma.auditLog.count.mockResolvedValue(3);
    await expect(repo.count({ tenantId: null })).resolves.toBe(3);
    expect(prisma.auditLog.count.mock.calls[0][0].where.tenantId).toBeNull();
  });

  it("construit la plage de dates gte/lte", async () => {
    const { prisma, repo } = build();
    const from = new Date("2026-01-01");
    const to = new Date("2026-02-01");
    prisma.auditLog.count.mockResolvedValue(0);
    await repo.count({ from, to });
    expect(prisma.auditLog.count).toHaveBeenCalledWith({ where: expect.objectContaining({ createdAt: { gte: from, lte: to } }) });
    await repo.count({ from });
    expect(prisma.auditLog.count.mock.calls[1][0].where.createdAt).toEqual({ gte: from, lte: undefined });
  });
});
