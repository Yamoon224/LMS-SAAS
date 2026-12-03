import { TwoFactorPrismaRepository } from "./two-factor.prisma-repository";

function build() {
  const prisma = {
    user: { findUnique: jest.fn(), update: jest.fn().mockReturnValue("userUpdate"), updateMany: jest.fn() },
    twoFactorRecoveryCode: {
      deleteMany: jest.fn().mockReturnValue("rcDelete"),
      createMany: jest.fn().mockReturnValue("rcCreate"),
      findMany: jest.fn(),
      updateMany: jest.fn(),
    },
    twoFactorChallenge: {
      deleteMany: jest.fn().mockReturnValue("chDelete"),
      create: jest.fn(),
      findFirst: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn().mockResolvedValue(undefined),
  };
  return { prisma, repo: new TwoFactorPrismaRepository(prisma as never) };
}

describe("TwoFactorPrismaRepository", () => {
  it("findUser fusionne le profil d'auth et l'etat 2FA", async () => {
    const { prisma, repo } = build();
    const lockedUntil = new Date("2026-05-01");
    prisma.user.findUnique.mockResolvedValueOnce({
      id: "u1", tenantId: null, type: "PLATFORM_ADMIN", email: "e", passwordHash: "h", status: "ACTIVE", twoFactorEnabled: true,
      roles: [{ role: { name: "R", permissions: [{ permission: { code: "p" } }] } }],
      twoFactorSecret: "enc", twoFactorLastStep: 42, twoFactorFailedAttempts: 2, twoFactorLockedUntil: lockedUntil,
    });
    await expect(repo.findUser("u1")).resolves.toMatchObject({
      id: "u1", roles: ["R"], permissions: ["p"], twoFactorSecretEncrypted: "enc", lastStep: 42, failedAttempts: 2, lockedUntil,
    });
    prisma.user.findUnique.mockResolvedValueOnce(null);
    await expect(repo.findUser("zz")).resolves.toBeNull();
  });

  it("savePendingSecret enregistre le secret chiffre et desactive la 2FA", async () => {
    const { prisma, repo } = build();
    await repo.savePendingSecret("u1", "enc");
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "u1" },
      data: { twoFactorSecret: "enc", twoFactorEnabled: false, twoFactorLastStep: null },
    });
  });

  it("enable active et remet les compteurs a zero", async () => {
    const { prisma, repo } = build();
    await repo.enable("u1", 7);
    const arg = prisma.user.update.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "u1" });
    expect(arg.data).toMatchObject({ twoFactorEnabled: true, twoFactorLastStep: 7, twoFactorFailedAttempts: 0, twoFactorLockedUntil: null });
    expect(arg.data.twoFactorEnabledAt).toBeInstanceOf(Date);
  });

  it("disable et resetAll effacent secret, codes et defis dans une transaction", async () => {
    const { prisma, repo } = build();
    await repo.disable("u1");
    expect(prisma.user.update.mock.calls[0][0].data).toMatchObject({ twoFactorSecret: null, twoFactorEnabled: false, twoFactorEnabledAt: null });
    expect(prisma.twoFactorRecoveryCode.deleteMany).toHaveBeenCalledWith({ where: { userId: "u1" } });
    expect(prisma.twoFactorChallenge.deleteMany).toHaveBeenCalledWith({ where: { userId: "u1" } });
    expect(prisma.$transaction).toHaveBeenCalledWith(["userUpdate", "rcDelete", "chDelete"]);
    await repo.resetAll("u2");
    expect(prisma.$transaction).toHaveBeenCalledTimes(2);
  });

  it("replaceRecoveryCodes remplace atomiquement par des hashes", async () => {
    const { prisma, repo } = build();
    await repo.replaceRecoveryCodes("u1", ["h1", "h2"]);
    expect(prisma.twoFactorRecoveryCode.createMany).toHaveBeenCalledWith({
      data: [{ userId: "u1", codeHash: "h1" }, { userId: "u1", codeHash: "h2" }],
    });
    expect(prisma.$transaction).toHaveBeenCalledWith(["rcDelete", "rcCreate"]);
  });

  it("listUnusedRecoveryCodes ne liste que les codes non utilises", async () => {
    const { prisma, repo } = build();
    prisma.twoFactorRecoveryCode.findMany.mockResolvedValue([{ id: "c1", codeHash: "h" }]);
    await expect(repo.listUnusedRecoveryCodes("u1")).resolves.toEqual([{ id: "c1", codeHash: "h" }]);
    expect(prisma.twoFactorRecoveryCode.findMany).toHaveBeenCalledWith({
      where: { userId: "u1", usedAt: null },
      select: { id: true, codeHash: true },
    });
  });

  it("consumeRecoveryCode est atomique (usage unique)", async () => {
    const { prisma, repo } = build();
    prisma.twoFactorRecoveryCode.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    await expect(repo.consumeRecoveryCode("c1")).resolves.toBe(true);
    await expect(repo.consumeRecoveryCode("c1")).resolves.toBe(false);
    expect(prisma.twoFactorRecoveryCode.updateMany.mock.calls[0][0].where).toEqual({ id: "c1", usedAt: null });
  });

  it("acceptStep refuse le rejeu d'un pas deja utilise", async () => {
    const { prisma, repo } = build();
    prisma.user.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    await expect(repo.acceptStep("u1", 10)).resolves.toBe(true);
    await expect(repo.acceptStep("u1", 10)).resolves.toBe(false);
    expect(prisma.user.updateMany).toHaveBeenCalledWith({
      where: { id: "u1", OR: [{ twoFactorLastStep: null }, { twoFactorLastStep: { lt: 10 } }] },
      data: { twoFactorLastStep: 10 },
    });
  });

  it("registerFailure incremente puis verrouille au seuil", async () => {
    const { prisma, repo } = build();
    const lockUntil = new Date("2026-05-01");
    prisma.user.update.mockReset();
    prisma.user.update.mockResolvedValueOnce({ twoFactorFailedAttempts: 2 });
    await expect(repo.registerFailure("u1", 5, lockUntil)).resolves.toBeNull();
    expect(prisma.user.update).toHaveBeenCalledTimes(1);
    expect(prisma.user.update.mock.calls[0][0].data).toEqual({ twoFactorFailedAttempts: { increment: 1 } });

    prisma.user.update.mockResolvedValueOnce({ twoFactorFailedAttempts: 5 }).mockResolvedValueOnce({});
    await expect(repo.registerFailure("u1", 5, lockUntil)).resolves.toBe(lockUntil);
    expect(prisma.user.update).toHaveBeenLastCalledWith({
      where: { id: "u1" },
      data: { twoFactorFailedAttempts: 0, twoFactorLockedUntil: lockUntil },
    });
  });

  it("resetFailures", async () => {
    const { prisma, repo } = build();
    await repo.resetFailures("u1");
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: "u1" }, data: { twoFactorFailedAttempts: 0, twoFactorLockedUntil: null } });
  });

  it("createChallenge stocke le hash du defi", async () => {
    const { prisma, repo } = build();
    const expiresAt = new Date("2026-05-01");
    await repo.createChallenge("u1", "LOGIN" as never, "th", expiresAt);
    expect(prisma.twoFactorChallenge.create).toHaveBeenCalledWith({ data: { userId: "u1", purpose: "LOGIN", tokenHash: "th", expiresAt } });
  });

  it("findActiveChallenge exclut consomme/expire", async () => {
    const { prisma, repo } = build();
    const now = new Date("2026-05-01");
    prisma.twoFactorChallenge.findFirst.mockResolvedValueOnce({ id: "ch", userId: "u1", purpose: "LOGIN", tokenHash: "th" }).mockResolvedValueOnce(null);
    await expect(repo.findActiveChallenge("th", now)).resolves.toEqual({ id: "ch", userId: "u1", purpose: "LOGIN" });
    expect(prisma.twoFactorChallenge.findFirst).toHaveBeenCalledWith({ where: { tokenHash: "th", consumedAt: null, expiresAt: { gt: now } } });
    await expect(repo.findActiveChallenge("x", now)).resolves.toBeNull();
  });

  it("consumeChallenge est a usage unique et deleteChallenges purge par utilisateur", async () => {
    const { prisma, repo } = build();
    prisma.twoFactorChallenge.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    await expect(repo.consumeChallenge("ch")).resolves.toBe(true);
    await expect(repo.consumeChallenge("ch")).resolves.toBe(false);
    expect(prisma.twoFactorChallenge.updateMany.mock.calls[0][0].where).toEqual({ id: "ch", consumedAt: null });
    await repo.deleteChallenges("u1");
    expect(prisma.twoFactorChallenge.deleteMany).toHaveBeenCalledWith({ where: { userId: "u1" } });
  });
});
