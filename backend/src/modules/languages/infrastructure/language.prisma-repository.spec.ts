import { LanguagePrismaRepository } from "./language.prisma-repository";

describe("LanguagePrismaRepository", () => {
  const languageSetting = { findMany: jest.fn(), upsert: jest.fn() };
  const repo = new LanguagePrismaRepository({ languageSetting } as never);

  beforeEach(() => jest.resetAllMocks());

  it("lists the codes of disabled languages", async () => {
    languageSetting.findMany.mockResolvedValue([{ code: "de" }, { code: "es" }]);
    await expect(repo.listDisabledCodes()).resolves.toEqual(["de", "es"]);
    expect(languageSetting.findMany).toHaveBeenCalledWith({ where: { enabled: false }, select: { code: true } });
  });

  it("upserts the enabled flag", async () => {
    await repo.setEnabled("de", true);
    expect(languageSetting.upsert).toHaveBeenCalledWith({
      where: { code: "de" },
      create: { code: "de", enabled: true },
      update: { enabled: true },
    });
  });
});
