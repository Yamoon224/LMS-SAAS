import { IntegrationSettingPrismaRepository } from "./integration-setting.prisma-repository";

const updatedAt = new Date("2026-01-01");

function build() {
  const prisma = { integrationSetting: { findMany: jest.fn(), findUnique: jest.fn(), upsert: jest.fn(), deleteMany: jest.fn() } };
  return { prisma, repo: new IntegrationSettingPrismaRepository(prisma as never) };
}

describe("IntegrationSettingPrismaRepository", () => {
  it("findAll mappe et filtre les valeurs non-chaines", async () => {
    const { prisma, repo } = build();
    prisma.integrationSetting.findMany.mockResolvedValue([
      { provider: "EMAIL_SMTP", values: { host: "h", port: 25, nested: {} }, secrets: { password: "enc" }, updatedBy: "u1", updatedAt },
    ]);
    await expect(repo.findAll()).resolves.toEqual([
      { provider: "EMAIL_SMTP", values: { host: "h" }, secrets: { password: "enc" }, updatedBy: "u1", updatedAt },
    ]);
  });

  it("traite values/secrets non-objet (null, tableau, chaine) comme vides", async () => {
    const { prisma, repo } = build();
    prisma.integrationSetting.findMany.mockResolvedValue([
      { provider: "A", values: null, secrets: ["x"], updatedBy: null, updatedAt },
      { provider: "B", values: "str", secrets: undefined, updatedBy: null, updatedAt },
    ]);
    const out = await repo.findAll();
    expect(out.map((o) => [o.values, o.secrets])).toEqual([[{}, {}], [{}, {}]]);
  });

  it("find par fournisseur, null si absent", async () => {
    const { prisma, repo } = build();
    prisma.integrationSetting.findUnique.mockResolvedValueOnce({ provider: "X", values: {}, secrets: {}, updatedBy: null, updatedAt }).mockResolvedValueOnce(null);
    await expect(repo.find("X" as never)).resolves.toMatchObject({ provider: "X" });
    expect(prisma.integrationSetting.findUnique).toHaveBeenCalledWith({ where: { provider: "X" } });
    await expect(repo.find("Y" as never)).resolves.toBeNull();
  });

  it("save fait un upsert par fournisseur", async () => {
    const { prisma, repo } = build();
    const data = { provider: "X" as never, values: { a: "1" }, secrets: { s: "enc" }, updatedBy: "u1" };
    await repo.save(data);
    expect(prisma.integrationSetting.upsert).toHaveBeenCalledWith({
      where: { provider: "X" },
      create: data,
      update: { values: { a: "1" }, secrets: { s: "enc" }, updatedBy: "u1" },
    });
  });

  it("delete est idempotent (deleteMany)", async () => {
    const { prisma, repo } = build();
    await repo.delete("X" as never);
    expect(prisma.integrationSetting.deleteMany).toHaveBeenCalledWith({ where: { provider: "X" } });
  });
});
