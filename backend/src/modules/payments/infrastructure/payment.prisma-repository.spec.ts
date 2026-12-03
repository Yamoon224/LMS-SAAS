import { PaymentPrismaRepository } from "./payment.prisma-repository";

const UUID = "123e4567-e89b-12d3-a456-426614174000";
const createdAt = new Date("2026-03-05T10:00:00Z");

const row = (over: Record<string, unknown> = {}) => ({
  id: "p1",
  tenantId: "t1",
  providerId: UUID,
  type: "SUBSCRIPTION",
  method: "WAVE",
  amount: 1000,
  currency: "XOF",
  providerFee: 10,
  commissionAmount: 5,
  providerReference: "ref",
  status: "SUCCEEDED",
  subscriptionId: "s1",
  enrollmentId: null,
  creditPackId: null,
  failureReason: null,
  createdAt,
  ...over,
});

describe("PaymentPrismaRepository", () => {
  const payment = { findUnique: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), update: jest.fn() };
  const repo = new PaymentPrismaRepository({ payment } as never);
  beforeEach(() => jest.resetAllMocks());

  it("findById mappe vers le domaine ou renvoie null", async () => {
    payment.findUnique.mockResolvedValueOnce(row());
    const found = await repo.findById("p1");
    expect(payment.findUnique).toHaveBeenCalledWith({ where: { id: "p1" } });
    expect(found).toMatchObject({ id: "p1", tenantId: "t1", amount: 1000, status: "SUCCEEDED" });
    payment.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findById("x")).toBeNull();
  });

  it("findByProviderReference avec UUID utilise la clé composite", async () => {
    payment.findUnique.mockResolvedValue(row());
    await repo.findByProviderReference(UUID, "ref");
    expect(payment.findUnique).toHaveBeenCalledWith({ where: { providerId_providerReference: { providerId: UUID, providerReference: "ref" } } });
  });

  it("findByProviderReference avec un code passe par la relation provider", async () => {
    payment.findFirst.mockResolvedValueOnce(row());
    expect(await repo.findByProviderReference("PAYSTACK", "ref")).not.toBeNull();
    expect(payment.findFirst).toHaveBeenCalledWith({ where: { providerReference: "ref", provider: { code: "PAYSTACK" } } });
    payment.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findByProviderReference("PAYSTACK", "none")).toBeNull();
  });

  it("create persiste toutes les données", async () => {
    payment.create.mockResolvedValue(row());
    const data = {
      tenantId: "t1", providerId: UUID, type: "SUBSCRIPTION", method: "WAVE", amount: 1000, currency: "XOF",
      providerReference: "ref", subscriptionId: "s1", enrollmentId: undefined, creditPackId: undefined, rawPayload: { a: 1 },
    };
    const created = await repo.create(data as never);
    expect(payment.create).toHaveBeenCalledWith({ data });
    expect(created.id).toBe("p1");
  });

  it("save met à jour statut et frais", async () => {
    await repo.save({ id: "p1", status: "FAILED", providerFee: 1, commissionAmount: 2, failureReason: "x" } as never);
    expect(payment.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { status: "FAILED", providerFee: 1, commissionAmount: 2, failureReason: "x" },
    });
  });

  it("listInvoices filtre par tenant et mappe les descriptions", async () => {
    payment.findMany.mockResolvedValue([
      row({ type: "CREDIT_PURCHASE", creditPack: { name: "Pack", creditsAmount: 50 }, subscription: null }),
      row({ id: "p2", subscription: { planPrice: { period: "MONTHLY", plan: { name: "Pro" } } }, creditPack: null }),
      row({ id: "p3", subscription: { planPrice: { period: "WEIRD", plan: { name: "Pro" } } }, creditPack: null }),
      row({ id: "p4", subscription: null, creditPack: null }),
      row({ id: "p5", type: "CREDIT_PURCHASE", subscription: null, creditPack: null }),
    ]);
    const res = await repo.listInvoices("t1");
    const call = payment.findMany.mock.calls[0][0];
    expect(call.where.tenantId).toBe("t1");
    expect(call.orderBy).toEqual({ createdAt: "desc" });
    expect(res.map((i) => i.description)).toEqual([
      "Pack de crédits IA « Pack » (50 crédits)",
      "Abonnement Pro (mensuel)",
      "Abonnement Pro (WEIRD)",
      "Abonnement",
      "Achat de crédits IA",
    ]);
    expect(res[0]).toMatchObject({ paymentId: "p1", issuedAt: createdAt, amount: 1000 });
    expect(res[0]!.number).toEqual(expect.any(String));
  });

  it("findInvoice restreint au tenant et à l'id", async () => {
    payment.findFirst.mockResolvedValueOnce(row({ subscription: null, creditPack: null }));
    expect(await repo.findInvoice("t1", "p1")).toMatchObject({ paymentId: "p1" });
    expect(payment.findFirst.mock.calls[0][0].where).toMatchObject({ tenantId: "t1", id: "p1" });
    payment.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findInvoice("t1", "zz")).toBeNull();
  });

  it("storeRawWebhookPayload enregistre le payload", async () => {
    await repo.storeRawWebhookPayload("p1", { ev: 1 });
    expect(payment.update).toHaveBeenCalledWith({ where: { id: "p1" }, data: { rawPayload: { ev: 1 } } });
  });
});
