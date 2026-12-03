import { PaymentProviderConfigPrismaRepository } from "./payment-provider-config.prisma-repository";

jest.mock("@shared/crypto/secrets-cipher", () => ({ encryptSecret: (v: string) => `enc(${v})` }));

const rec = (over: Record<string, unknown> = {}) => ({
  id: "1", code: "PAYSTACK", label: "Paystack", isActive: true, isTestMode: false, priority: 1,
  supportedMethods: ["CARD", "WAVE"], encryptedCredentials: { secret: "enc" }, ...over,
});

describe("PaymentProviderConfigPrismaRepository", () => {
  const db = { findUnique: jest.fn(), findMany: jest.fn(), upsert: jest.fn(), update: jest.fn(), delete: jest.fn() };
  const repo = new PaymentProviderConfigPrismaRepository({ paymentProvider: db } as never);
  beforeEach(() => jest.resetAllMocks());

  it("findById ne renvoie jamais les identifiants chiffrés", async () => {
    db.findUnique.mockResolvedValueOnce(rec());
    const r = await repo.findById("1");
    expect(db.findUnique).toHaveBeenCalledWith({ where: { id: "1" } });
    expect(r).toEqual({ id: "1", code: "PAYSTACK", label: "Paystack", isActive: true, isTestMode: false, priority: 1, supportedMethods: ["CARD", "WAVE"] });
    db.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("2")).toBeNull();
  });

  it("findActiveByMethod filtre actifs, trie par priorité, filtre la méthode", async () => {
    db.findMany.mockResolvedValue([rec(), rec({ id: "2", supportedMethods: ["CARD"] })]);
    const res = await repo.findActiveByMethod("WAVE" as never);
    expect(db.findMany).toHaveBeenCalledWith({ where: { isActive: true }, orderBy: { priority: "asc" } });
    expect(res.map((r) => r.id)).toEqual(["1"]);
  });

  it("findByCode", async () => {
    db.findUnique.mockResolvedValueOnce(rec());
    expect((await repo.findByCode("PAYSTACK"))?.code).toBe("PAYSTACK");
    expect(db.findUnique).toHaveBeenCalledWith({ where: { code: "PAYSTACK" } });
    db.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findByCode("X")).toBeNull();
  });

  it("listAll trie par priorité", async () => {
    db.findMany.mockResolvedValue([rec()]);
    expect(await repo.listAll()).toHaveLength(1);
    expect(db.findMany).toHaveBeenCalledWith({ orderBy: { priority: "asc" } });
  });

  it("upsert chiffre chaque identifiant avant stockage", async () => {
    db.upsert.mockResolvedValue(rec());
    await repo.upsert({
      code: "PAYSTACK", label: "L", isActive: true, isTestMode: true, priority: 2, supportedMethods: ["CARD"],
      credentials: { secretKey: "sk_live", pub: "pk" },
    } as never);
    const arg = db.upsert.mock.calls[0][0];
    expect(arg.where).toEqual({ code: "PAYSTACK" });
    expect(arg.update.encryptedCredentials).toEqual({ secretKey: "enc(sk_live)", pub: "enc(pk)" });
    expect(arg.create.encryptedCredentials).toEqual({ secretKey: "enc(sk_live)", pub: "enc(pk)" });
    expect(JSON.stringify(arg)).not.toContain('"sk_live"');
    expect(arg.create).toMatchObject({ code: "PAYSTACK", label: "L", priority: 2 });
  });

  it("setActive", async () => {
    await repo.setActive("PAYSTACK", false);
    expect(db.update).toHaveBeenCalledWith({ where: { code: "PAYSTACK" }, data: { isActive: false } });
  });

  it("deleteByCode : code inconnu de l'énumération => null sans requête", async () => {
    expect(await repo.deleteByCode("NOPE")).toBeNull();
    expect(db.findUnique).not.toHaveBeenCalled();
  });

  it("deleteByCode : introuvable => null", async () => {
    db.findUnique.mockResolvedValue(null);
    expect(await repo.deleteByCode("PAYSTACK")).toBeNull();
  });

  it("deleteByCode : refuse si des paiements existent", async () => {
    db.findUnique.mockResolvedValue({ id: "1", _count: { payments: 3 } });
    expect(await repo.deleteByCode("PAYSTACK")).toEqual({ deleted: false, paymentCount: 3 });
    expect(db.delete).not.toHaveBeenCalled();
  });

  it("deleteByCode : supprime sinon", async () => {
    db.findUnique.mockResolvedValue({ id: "1", _count: { payments: 0 } });
    expect(await repo.deleteByCode("PAYSTACK")).toEqual({ deleted: true, paymentCount: 0 });
    expect(db.delete).toHaveBeenCalledWith({ where: { id: "1" } });
  });
});
