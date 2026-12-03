import { toSaleInvoiceContext } from "./sale-invoice-context.mapper";
import { SaleInvoiceContextPrismaAdapter } from "./sale-invoice-context.prisma-adapter";
import { LearnerBillingProfilePrismaRepository, SaleQuoteDataPrismaAdapter } from "./sale-quote-data.prisma-adapter";

const payment = (over: Record<string, unknown> = {}) => ({
  id: "p1", tenantId: "t1", type: "COURSE_ENROLLMENT", status: "SUCCEEDED", amount: 100, currency: "XOF", updatedAt: new Date("2026-01-01"),
  enrollmentId: "e1",
  tenant: { name: "Acme", country: "CI", legalInfo: { legalName: " Acme SA ", taxId: "NIF1", registrationNumber: "RC", address: "Abidjan" } },
  enrollment: { userId: "u1", course: { title: "Cours" }, user: { firstName: "A", lastName: "B", email: "a@b.c" } },
  ...over,
});

describe("toSaleInvoiceContext", () => {
  it("construit le contexte, la raison sociale de l'acheteur prime", () => {
    const ctx = toSaleInvoiceContext(payment() as never, { companyName: "Corp", taxId: " T ", address: null });
    expect(ctx).toMatchObject({
      tenantId: "t1", paymentId: "p1", sellerName: "Acme SA", sellerTaxId: "NIF1", sellerRccm: "RC", sellerAddress: "Abidjan",
      buyerName: "Corp", buyerTaxId: "T", buyerAddress: null, buyerEmail: "a@b.c", courseTitle: "Cours", buyerUserId: "u1",
    });
  });

  it("repli : nom de la personne et nom du tenant, legalInfo absent", () => {
    const ctx = toSaleInvoiceContext(payment({ tenant: { name: "Acme", country: "CI", legalInfo: null } }) as never, null);
    expect(ctx).toMatchObject({ sellerName: "Acme", sellerTaxId: null, buyerName: "A B" });
  });

  it("acheteur inconnu => Client", () => {
    const ctx = toSaleInvoiceContext(payment({ enrollment: { userId: null, course: { title: "C" }, user: null } }) as never, null);
    expect(ctx).toMatchObject({ buyerName: "Client", buyerEmail: null });
  });

  it("null si rien à facturer", () => {
    expect(toSaleInvoiceContext(payment({ type: "SUBSCRIPTION" }) as never, null)).toBeNull();
    expect(toSaleInvoiceContext(payment({ enrollmentId: null }) as never, null)).toBeNull();
    expect(toSaleInvoiceContext(payment({ enrollment: null }) as never, null)).toBeNull();
    expect(toSaleInvoiceContext(payment({ status: "PENDING" }) as never, null)).toBeNull();
  });
});

describe("SaleInvoiceContextPrismaAdapter", () => {
  const db = { payment: { findUnique: jest.fn() }, learnerBillingProfile: { findUnique: jest.fn() } };
  const adapter = new SaleInvoiceContextPrismaAdapter(db as never);
  beforeEach(() => jest.resetAllMocks());

  it("null si paiement introuvable", async () => {
    db.payment.findUnique.mockResolvedValue(null);
    expect(await adapter.load("zz")).toBeNull();
  });

  it("charge le profil de facturation de l'apprenant", async () => {
    db.payment.findUnique.mockResolvedValue(payment());
    db.learnerBillingProfile.findUnique.mockResolvedValue({ companyName: "Corp", taxId: null, address: null });
    expect((await adapter.load("p1"))?.buyerName).toBe("Corp");
    expect(db.learnerBillingProfile.findUnique).toHaveBeenCalledWith({ where: { userId: "u1" } });
  });

  it("sans userId, pas de lecture du profil", async () => {
    db.payment.findUnique.mockResolvedValue(payment({ enrollment: { userId: null, course: { title: "C" }, user: null } }));
    expect((await adapter.load("p1"))?.buyerName).toBe("Client");
    expect(db.learnerBillingProfile.findUnique).not.toHaveBeenCalled();
  });
});

describe("SaleQuoteDataPrismaAdapter", () => {
  const db = { tenant: { findUnique: jest.fn() }, enrollment: { findFirst: jest.fn() } };
  const adapter = new SaleQuoteDataPrismaAdapter(db as never);
  beforeEach(() => jest.resetAllMocks());

  it("tenantCountry", async () => {
    db.tenant.findUnique.mockResolvedValueOnce({ country: "CI" });
    expect(await adapter.tenantCountry("t1")).toBe("CI");
    db.tenant.findUnique.mockResolvedValueOnce(null);
    expect(await adapter.tenantCountry("t2")).toBeNull();
  });

  it("enrollmentPricing restreint à l'apprenant et au tenant du cours", async () => {
    db.enrollment.findFirst.mockResolvedValueOnce({ pricePaid: 500, currency: "XOF", status: "ACTIVE" });
    expect(await adapter.enrollmentPricing("e1", "u1", "t1")).toEqual({ amount: 500, currency: "XOF", status: "ACTIVE" });
    expect(db.enrollment.findFirst.mock.calls[0][0].where).toEqual({ id: "e1", userId: "u1", course: { tenantId: "t1" } });
    db.enrollment.findFirst.mockResolvedValueOnce(null);
    expect(await adapter.enrollmentPricing("e1", "u2", "t1")).toBeNull();
  });
});

describe("LearnerBillingProfilePrismaRepository", () => {
  const db = { learnerBillingProfile: { findUnique: jest.fn(), upsert: jest.fn() } };
  const repo = new LearnerBillingProfilePrismaRepository(db as never);
  beforeEach(() => jest.resetAllMocks());

  it("find mappe uniquement les champs du profil", async () => {
    db.learnerBillingProfile.findUnique.mockResolvedValueOnce({ userId: "u1", companyName: "C", taxId: "T", address: "A", id: "x" });
    expect(await repo.find("u1")).toEqual({ companyName: "C", taxId: "T", address: "A" });
    db.learnerBillingProfile.findUnique.mockResolvedValueOnce(null);
    expect(await repo.find("u2")).toBeNull();
  });

  it("save upsert par userId", async () => {
    const profile = { companyName: "C", taxId: null, address: null };
    await repo.save("u1", profile);
    expect(db.learnerBillingProfile.upsert).toHaveBeenCalledWith({ where: { userId: "u1" }, create: { userId: "u1", ...profile }, update: profile });
  });
});
