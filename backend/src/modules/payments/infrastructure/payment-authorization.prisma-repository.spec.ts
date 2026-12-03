import { PaymentAuthorizationPrismaRepository } from "./payment-authorization.prisma-repository";

jest.mock("@shared/crypto/secrets-cipher", () => ({
  encryptSecret: (v: string) => `enc(${v})`,
  decryptSecret: (v: string) => v.slice(4, -1),
}));

describe("PaymentAuthorizationPrismaRepository", () => {
  const db = { upsert: jest.fn(), findFirst: jest.fn(), deleteMany: jest.fn(), update: jest.fn(), updateMany: jest.fn() };
  const repo = new PaymentAuthorizationPrismaRepository({ tenantPaymentAuthorization: db } as never);
  beforeEach(() => jest.resetAllMocks());

  it("upsert chiffre le code et remet à zéro l'historique d'échecs", async () => {
    await repo.upsert({ tenantId: "t", providerCode: "PAYSTACK", authorizationCode: "AUTH", customerEmail: "a@b.c" } as never);
    const arg = db.upsert.mock.calls[0][0];
    expect(arg.where).toEqual({ tenantId_providerCode: { tenantId: "t", providerCode: "PAYSTACK" } });
    expect(arg.create).toMatchObject({ tenantId: "t", encryptedAuthorizationCode: "enc(AUTH)", last4: null, brand: null, failedAttempts: 0 });
    expect(arg.update).toMatchObject({ encryptedAuthorizationCode: "enc(AUTH)", failedAttempts: 0, lastFailureReason: null, lastFailedAt: null });
    expect(JSON.stringify(arg)).not.toContain('"AUTH"');
  });

  it("upsert conserve last4 et brand fournis", async () => {
    await repo.upsert({ tenantId: "t", providerCode: "PAYSTACK", authorizationCode: "A", customerEmail: "e", last4: "4081", brand: "visa" } as never);
    expect(db.upsert.mock.calls[0][0].update).toMatchObject({ last4: "4081", brand: "visa" });
  });

  it("findForTenant déchiffre ; null si absent", async () => {
    db.findFirst.mockResolvedValueOnce({ tenantId: "t", providerCode: "PAYSTACK", encryptedAuthorizationCode: "enc(AUTH)", customerEmail: "e", last4: "1", brand: "visa" });
    expect(await repo.findForTenant("t")).toEqual({ tenantId: "t", providerCode: "PAYSTACK", authorizationCode: "AUTH", customerEmail: "e", last4: "1", brand: "visa" });
    expect(db.findFirst).toHaveBeenCalledWith({ where: { tenantId: "t" }, orderBy: { updatedAt: "desc" } });
    db.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findForTenant("t2")).toBeNull();
  });

  it("deleteForTenant renvoie true si quelque chose est supprimé", async () => {
    db.deleteMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect(await repo.deleteForTenant("t")).toBe(true);
    expect(await repo.deleteForTenant("t")).toBe(false);
    expect(db.deleteMany).toHaveBeenCalledWith({ where: { tenantId: "t" } });
  });

  it("recordFailure : 0 si pas de carte, sinon incrémente et tronque le motif", async () => {
    db.findFirst.mockResolvedValueOnce(null);
    expect(await repo.recordFailure("t", "x")).toBe(0);
    expect(db.update).not.toHaveBeenCalled();
    db.findFirst.mockResolvedValueOnce({ id: "a1" });
    db.update.mockResolvedValue({ failedAttempts: 3 });
    const now = new Date();
    expect(await repo.recordFailure("t", "x".repeat(600), now)).toBe(3);
    const arg = db.update.mock.calls[0][0];
    expect(arg.where).toEqual({ id: "a1" });
    expect(arg.data.failedAttempts).toEqual({ increment: 1 });
    expect(arg.data.lastFailureReason).toHaveLength(500);
    expect(arg.data.lastFailedAt).toBe(now);
  });

  it("resetFailures ne touche que les lignes en échec du tenant", async () => {
    await repo.resetFailures("t");
    expect(db.updateMany).toHaveBeenCalledWith({
      where: { tenantId: "t", failedAttempts: { gt: 0 } },
      data: { failedAttempts: 0, lastFailureReason: null, lastFailedAt: null },
    });
  });
});
