import { AuthPrismaRepository, toAuthUserRecord, USER_INCLUDE } from "./auth.prisma-repository";

const userRow = {
  id: "u1",
  tenantId: "t1",
  type: "COMPANY_USER",
  email: "a@x.io",
  passwordHash: "h",
  status: "ACTIVE",
  twoFactorEnabled: true,
  roles: [
    { role: { name: "Admin", permissions: [{ permission: { code: "a.read" } }, { permission: { code: "a.write" } }] } },
    { role: { name: "Support", permissions: [{ permission: { code: "a.read" } }] } },
  ],
};

function build() {
  const prisma = {
    user: { findFirst: jest.fn(), findUnique: jest.fn() },
    refreshToken: { findFirst: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
  };
  return { prisma, repo: new AuthPrismaRepository(prisma as never) };
}

describe("toAuthUserRecord", () => {
  it("aplatit roles et deduplique les permissions", () => {
    expect(toAuthUserRecord(userRow as never)).toEqual({
      id: "u1",
      tenantId: "t1",
      type: "COMPANY_USER",
      email: "a@x.io",
      passwordHash: "h",
      status: "ACTIVE",
      roles: ["Admin", "Support"],
      permissions: ["a.read", "a.write"],
      twoFactorEnabled: true,
    });
  });
});

describe("AuthPrismaRepository", () => {
  it("findByEmail est borne par tenant + email", async () => {
    const { prisma, repo } = build();
    prisma.user.findFirst.mockResolvedValueOnce(userRow).mockResolvedValueOnce(null);
    await expect(repo.findByEmail("t1", "a@x.io")).resolves.toMatchObject({ id: "u1" });
    expect(prisma.user.findFirst).toHaveBeenCalledWith({ where: { tenantId: "t1", email: "a@x.io" }, include: USER_INCLUDE });
    await expect(repo.findByEmail(null, "b@x.io")).resolves.toBeNull();
    expect(prisma.user.findFirst).toHaveBeenLastCalledWith({ where: { tenantId: null, email: "b@x.io" }, include: USER_INCLUDE });
  });

  it("findById", async () => {
    const { prisma, repo } = build();
    prisma.user.findUnique.mockResolvedValueOnce(userRow).mockResolvedValueOnce(null);
    await expect(repo.findById("u1")).resolves.toMatchObject({ email: "a@x.io" });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: "u1" }, include: USER_INCLUDE });
    await expect(repo.findById("zz")).resolves.toBeNull();
  });

  it("findByValidRefreshTokenHash exclut les jetons revoques et expires", async () => {
    const { prisma, repo } = build();
    prisma.refreshToken.findFirst.mockResolvedValueOnce({ user: userRow }).mockResolvedValueOnce(null);
    await expect(repo.findByValidRefreshTokenHash("th")).resolves.toMatchObject({ id: "u1" });
    const where = prisma.refreshToken.findFirst.mock.calls[0][0].where;
    expect(where.tokenHash).toBe("th");
    expect(where.revokedAt).toBeNull();
    expect(where.expiresAt.gt).toBeInstanceOf(Date);
    await expect(repo.findByValidRefreshTokenHash("x")).resolves.toBeNull();
  });

  it("storeRefreshTokenHash", async () => {
    const { prisma, repo } = build();
    const expiresAt = new Date("2026-03-01");
    await repo.storeRefreshTokenHash("u1", "th", expiresAt);
    expect(prisma.refreshToken.create).toHaveBeenCalledWith({ data: { userId: "u1", tokenHash: "th", expiresAt } });
  });

  it("isRefreshTokenValid depend de la presence d'un jeton valide", async () => {
    const { prisma, repo } = build();
    prisma.refreshToken.findFirst.mockResolvedValueOnce({ id: "x" }).mockResolvedValueOnce(null);
    await expect(repo.isRefreshTokenValid("u1", "th")).resolves.toBe(true);
    await expect(repo.isRefreshTokenValid("u1", "th")).resolves.toBe(false);
    const where = prisma.refreshToken.findFirst.mock.calls[0][0].where;
    expect(where).toMatchObject({ userId: "u1", tokenHash: "th", revokedAt: null });
  });

  it("revokeRefreshToken et revokeAllRefreshTokens ne touchent que les jetons actifs de l'utilisateur", async () => {
    const { prisma, repo } = build();
    await repo.revokeRefreshToken("u1", "th");
    await repo.revokeAllRefreshTokens("u1");
    const first = prisma.refreshToken.updateMany.mock.calls[0][0];
    expect(first.where).toEqual({ userId: "u1", tokenHash: "th", revokedAt: null });
    expect(first.data.revokedAt).toBeInstanceOf(Date);
    const second = prisma.refreshToken.updateMany.mock.calls[1][0];
    expect(second.where).toEqual({ userId: "u1", revokedAt: null });
  });

  it("hash est un sha256 hexadecimal deterministe", () => {
    expect(AuthPrismaRepository.hash("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});
