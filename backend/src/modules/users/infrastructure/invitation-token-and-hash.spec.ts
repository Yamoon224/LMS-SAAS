import { InvitationTokenPrismaRepository } from "./invitation-token.prisma-repository";
import { PasswordHashPrismaReader } from "./password-hash.prisma-reader";

describe("InvitationTokenPrismaRepository", () => {
  const prisma = {
    invitationToken: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn(), deleteMany: jest.fn() },
  };
  const repo = new InvitationTokenPrismaRepository(prisma as never);
  beforeEach(() => jest.clearAllMocks());

  it("create stocke le hash (jamais le jeton en clair)", async () => {
    const expiresAt = new Date("2026-02-01");
    await repo.create("u1", "hash", expiresAt);
    expect(prisma.invitationToken.create).toHaveBeenCalledWith({ data: { userId: "u1", tokenHash: "hash", expiresAt } });
  });

  it("findValidByHash mappe l'enregistrement ou renvoie null", async () => {
    const d = new Date("2026-02-01");
    prisma.invitationToken.findUnique.mockResolvedValueOnce({ id: "i", userId: "u1", tokenHash: "h", expiresAt: d, consumedAt: null });
    await expect(repo.findValidByHash("h")).resolves.toEqual({ userId: "u1", tokenHash: "h", expiresAt: d, consumedAt: null });
    expect(prisma.invitationToken.findUnique).toHaveBeenCalledWith({ where: { tokenHash: "h" } });
    prisma.invitationToken.findUnique.mockResolvedValueOnce(null);
    await expect(repo.findValidByHash("x")).resolves.toBeNull();
  });

  it("consume marque le jeton consomme", async () => {
    await repo.consume("h");
    const arg = prisma.invitationToken.update.mock.calls[0][0];
    expect(arg.where).toEqual({ tokenHash: "h" });
    expect(arg.data.consumedAt).toBeInstanceOf(Date);
  });

  it("revokeAllForUser ne supprime que les jetons non consommes de l'utilisateur", async () => {
    await repo.revokeAllForUser("u1");
    expect(prisma.invitationToken.deleteMany).toHaveBeenCalledWith({ where: { userId: "u1", consumedAt: null } });
  });
});

describe("PasswordHashPrismaReader", () => {
  const prisma = { user: { findUnique: jest.fn() } };
  const reader = new PasswordHashPrismaReader(prisma as never);

  it("renvoie le hash en ne selectionnant que ce champ", async () => {
    prisma.user.findUnique.mockResolvedValue({ passwordHash: "h" });
    await expect(reader.getPasswordHash("u1")).resolves.toBe("h");
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: "u1" }, select: { passwordHash: true } });
  });

  it("renvoie null si utilisateur inconnu ou sans hash", async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ passwordHash: null });
    await expect(reader.getPasswordHash("x")).resolves.toBeNull();
    await expect(reader.getPasswordHash("y")).resolves.toBeNull();
  });
});
