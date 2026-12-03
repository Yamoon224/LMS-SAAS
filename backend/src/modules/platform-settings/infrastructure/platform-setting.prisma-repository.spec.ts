import { FINANCE_SETTING_KEYS } from "../domain/finance-settings";

import { PlatformSettingPrismaRepository } from "./platform-setting.prisma-repository";

function build() {
  const prisma = { platformSetting: { findMany: jest.fn(), create: jest.fn() } };
  return { prisma, repo: new PlatformSettingPrismaRepository(prisma as never) };
}

describe("PlatformSettingPrismaRepository", () => {
  it("listFinanceRows ne lit que les cles financieres", async () => {
    const { prisma, repo } = build();
    const rows = [{ key: FINANCE_SETTING_KEYS[0], value: "1", effectiveFrom: new Date("2026-01-01") }];
    prisma.platformSetting.findMany.mockResolvedValue(rows);
    await expect(repo.listFinanceRows()).resolves.toEqual(rows);
    expect(prisma.platformSetting.findMany).toHaveBeenCalledWith({
      where: { key: { in: [...FINANCE_SETTING_KEYS] } },
      select: { key: true, value: true, effectiveFrom: true },
    });
  });

  it("append ajoute une ligne historisee (jamais de mise a jour)", async () => {
    const { prisma, repo } = build();
    const effectiveFrom = new Date("2026-02-01");
    await repo.append(FINANCE_SETTING_KEYS[0], "5", effectiveFrom, "u1");
    expect(prisma.platformSetting.create).toHaveBeenCalledWith({
      data: { key: FINANCE_SETTING_KEYS[0], value: "5", effectiveFrom, changedByUserId: "u1" },
    });
    await repo.append(FINANCE_SETTING_KEYS[0], "6", effectiveFrom, null);
    expect(prisma.platformSetting.create.mock.calls[1][0].data.changedByUserId).toBeNull();
  });

  it("listHistory trie du plus recent et applique la limite", async () => {
    const { prisma, repo } = build();
    prisma.platformSetting.findMany.mockResolvedValue([{ key: "k", value: "v", effectiveFrom: new Date(), changedByUserId: "u1" }]);
    await expect(repo.listHistory(25)).resolves.toHaveLength(1);
    expect(prisma.platformSetting.findMany).toHaveBeenCalledWith({
      where: { key: { in: [...FINANCE_SETTING_KEYS] } },
      orderBy: { effectiveFrom: "desc" },
      take: 25,
      select: { key: true, value: true, effectiveFrom: true, changedByUserId: true },
    });
  });
});
