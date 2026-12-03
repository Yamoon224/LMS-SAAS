import { SaleInvoicePrismaRepository } from "./sale-invoice.prisma-repository";
import { issueSaleInvoiceRecord } from "./sale-invoice-issuer";

const rec = (over: Record<string, unknown> = {}) => ({
  id: "i1", tenantId: "t1", paymentId: "p1", enrollmentId: "e1", buyerUserId: "u1", year: 2026, sequence: 1, number: "FV-2026-0001",
  issuedAt: new Date("2026-01-01"), currency: "XOF", netAmount: 100, vatAmount: 18, vatRateBp: 1800, vatMode: "STANDARD",
  vatLegalNote: null, totalAmount: 118, description: "d", sellerName: "S", sellerTaxId: null, sellerRccm: null, sellerAddress: null,
  buyerName: "B", buyerEmail: null, buyerTaxId: null, buyerAddress: null, einvoiceStatus: "PENDING", einvoiceReference: null,
  einvoiceError: null, einvoiceAttempts: 0, einvoiceNextAttemptAt: null, ...over,
});

describe("SaleInvoicePrismaRepository", () => {
  const saleInvoice = { findUnique: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), update: jest.fn(), updateMany: jest.fn(), groupBy: jest.fn() };
  const repo = new SaleInvoicePrismaRepository({ saleInvoice } as never);
  beforeEach(() => jest.resetAllMocks());

  it("issue : facture existante => created false sans compteur", async () => {
    saleInvoice.findUnique.mockResolvedValue(rec());
    const res = await repo.issue({ paymentId: "p1", tenantId: "t1", issuedAt: new Date("2026-01-01") } as never);
    expect(res.created).toBe(false);
    expect(res.invoice).toMatchObject({ id: "i1", number: "FV-2026-0001", vatMode: "STANDARD" });
  });

  it("findByPaymentId", async () => {
    saleInvoice.findUnique.mockResolvedValueOnce(rec());
    expect((await repo.findByPaymentId("p1"))?.id).toBe("i1");
    expect(saleInvoice.findUnique).toHaveBeenCalledWith({ where: { paymentId: "p1" } });
    saleInvoice.findUnique.mockResolvedValueOnce(null);
    expect(await repo.findByPaymentId("zz")).toBeNull();
  });

  it("findByIdForTenant filtre par tenant", async () => {
    saleInvoice.findFirst.mockResolvedValueOnce(rec());
    expect(await repo.findByIdForTenant("t1", "i1")).not.toBeNull();
    expect(saleInvoice.findFirst).toHaveBeenCalledWith({ where: { id: "i1", tenantId: "t1" } });
    saleInvoice.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findByIdForTenant("t2", "i1")).toBeNull();
  });

  it("findByIdForBuyer filtre par acheteur", async () => {
    saleInvoice.findFirst.mockResolvedValueOnce(rec());
    expect(await repo.findByIdForBuyer("u1", "i1")).not.toBeNull();
    expect(saleInvoice.findFirst).toHaveBeenCalledWith({ where: { id: "i1", buyerUserId: "u1" } });
    saleInvoice.findFirst.mockResolvedValueOnce(null);
    expect(await repo.findByIdForBuyer("u2", "i1")).toBeNull();
  });

  it("listForTenant / listForBuyer", async () => {
    saleInvoice.findMany.mockResolvedValue([rec()]);
    await repo.listForTenant("t1", 500);
    expect(saleInvoice.findMany).toHaveBeenLastCalledWith({ where: { tenantId: "t1" }, orderBy: { issuedAt: "desc" }, take: 500 });
    await repo.listForBuyer("u1");
    expect(saleInvoice.findMany).toHaveBeenLastCalledWith({ where: { buyerUserId: "u1" }, orderBy: { issuedAt: "desc" } });
  });

  it("listDueForTransmission : PENDING dont la prochaine tentative est échue", async () => {
    saleInvoice.findMany.mockResolvedValue([rec()]);
    const now = new Date();
    expect(await repo.listDueForTransmission(now, 10)).toHaveLength(1);
    expect(saleInvoice.findMany).toHaveBeenCalledWith({
      where: { einvoiceStatus: "PENDING", OR: [{ einvoiceNextAttemptAt: null }, { einvoiceNextAttemptAt: { lte: now } }] },
      orderBy: { createdAt: "asc" },
      take: 10,
    });
  });

  it("saveTransmission", async () => {
    const t = { status: "SUBMITTED", reference: "ref", error: null, attempts: 1, nextAttemptAt: null, submittedAt: new Date() };
    await repo.saveTransmission("i1", t as never);
    expect(saleInvoice.update).toHaveBeenCalledWith({
      where: { id: "i1" },
      data: { einvoiceStatus: "SUBMITTED", einvoiceReference: "ref", einvoiceError: null, einvoiceAttempts: 1, einvoiceNextAttemptAt: null, einvoiceSubmittedAt: t.submittedAt },
    });
  });

  it("requeue ne remet en file que les REJECTED", async () => {
    const now = new Date();
    saleInvoice.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect(await repo.requeue("i1", now)).toBe(true);
    expect(await repo.requeue("i1", now)).toBe(false);
    expect(saleInvoice.updateMany.mock.calls[0][0]).toEqual({
      where: { id: "i1", einvoiceStatus: "REJECTED" },
      data: { einvoiceStatus: "PENDING", einvoiceAttempts: 0, einvoiceNextAttemptAt: now, einvoiceError: null },
    });
  });

  it("countByEInvoiceStatus et listByEInvoiceStatus", async () => {
    saleInvoice.groupBy.mockResolvedValue([{ einvoiceStatus: "PENDING", _count: { _all: 3 } }]);
    expect(await repo.countByEInvoiceStatus()).toEqual({ PENDING: 3 });
    saleInvoice.findMany.mockResolvedValue([rec()]);
    await repo.listByEInvoiceStatus("REJECTED", 5);
    expect(saleInvoice.findMany).toHaveBeenLastCalledWith({ where: { einvoiceStatus: "REJECTED" }, orderBy: { createdAt: "desc" }, take: 5 });
  });
});

describe("issueSaleInvoiceRecord", () => {
  const input = { paymentId: "p1", tenantId: "t1", issuedAt: new Date("2026-05-01T00:00:00Z") } as never;
  const build = () => {
    const tx = { $queryRaw: jest.fn().mockResolvedValue([{ last_number: 7 }]), saleInvoice: { create: jest.fn().mockResolvedValue({ id: "new" }) } };
    const prisma = {
      saleInvoice: { findUnique: jest.fn() },
      $transaction: jest.fn(async (cb: (t: typeof tx) => unknown) => cb(tx)),
    };
    return { tx, prisma };
  };

  it("crée la facture avec le numéro séquentiel dans la transaction", async () => {
    const { tx, prisma } = build();
    prisma.saleInvoice.findUnique.mockResolvedValue(null);
    const res = await issueSaleInvoiceRecord(prisma as never, input);
    expect(res).toEqual({ invoice: { id: "new" }, created: true });
    const data = tx.saleInvoice.create.mock.calls[0][0].data;
    expect(data).toMatchObject({ year: 2026, sequence: 7, paymentId: "p1" });
    expect(data.number).toEqual(expect.stringContaining("7"));
  });

  it("idempotent : renvoie l'existante", async () => {
    const { prisma } = build();
    prisma.saleInvoice.findUnique.mockResolvedValue({ id: "old" });
    expect(await issueSaleInvoiceRecord(prisma as never, input)).toEqual({ invoice: { id: "old" }, created: false });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it("course perdue sur la contrainte unique : renvoie la gagnante", async () => {
    const { prisma } = build();
    prisma.saleInvoice.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: "winner" });
    prisma.$transaction.mockRejectedValueOnce(new Error("P2002"));
    expect(await issueSaleInvoiceRecord(prisma as never, input)).toEqual({ invoice: { id: "winner" }, created: false });
  });

  it("autre erreur : propagée", async () => {
    const { prisma } = build();
    prisma.saleInvoice.findUnique.mockResolvedValue(null);
    prisma.$transaction.mockRejectedValueOnce(new Error("db down"));
    await expect(issueSaleInvoiceRecord(prisma as never, input)).rejects.toThrow("db down");
  });
});
