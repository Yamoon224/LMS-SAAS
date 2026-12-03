import { SaleCreditNotePrismaRepository } from "./sale-credit-note.prisma-repository";

const rec = (over: Record<string, unknown> = {}) => ({
  id: "n1", tenantId: "t1", invoiceId: "i1", invoiceNumber: "FV-1", paymentId: "p1", buyerUserId: "u1", year: 2026, sequence: 3,
  number: "AV-2026-0003", issuedAt: new Date("2026-02-01"), currency: "XOF", netAmount: 10, vatAmount: 2, vatRateBp: 1800,
  totalAmount: 12, reason: "r", einvoiceStatus: "PENDING", einvoiceReference: null, einvoiceError: null, einvoiceAttempts: 0,
  einvoiceNextAttemptAt: null, ...over,
});

describe("SaleCreditNotePrismaRepository", () => {
  const saleCreditNote = { findMany: jest.fn(), findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn(), groupBy: jest.fn() };
  const tx = { $queryRaw: jest.fn(), saleCreditNote };
  const prisma = { saleCreditNote, $transaction: jest.fn(async (cb: (t: typeof tx) => unknown) => cb(tx)) };
  const repo = new SaleCreditNotePrismaRepository(prisma as never);
  const invoice = { id: "i1", tenantId: "t1" };
  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation(async (cb: (t: typeof tx) => unknown) => cb(tx));
  });

  it("issue : verrou, plafond calculé sur les avoirs existants, numéro séquentiel", async () => {
    saleCreditNote.findMany.mockResolvedValue([{ totalAmount: 5, netAmount: 4, vatAmount: 1 }]);
    tx.$queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([{ last_number: 3 }]);
    saleCreditNote.create.mockResolvedValue(rec());
    const build = jest.fn().mockReturnValue({ tenantId: "t1", invoiceId: "i1", issuedAt: new Date("2026-02-01T00:00:00Z"), totalAmount: 12 });
    const res = await repo.issue(invoice, build);
    expect(saleCreditNote.findMany).toHaveBeenCalledWith({ where: { invoiceId: "i1" } });
    expect(build).toHaveBeenCalledTimes(1);
    expect(tx.$queryRaw).toHaveBeenCalledTimes(2);
    const data = saleCreditNote.create.mock.calls[0][0].data;
    expect(data).toMatchObject({ year: 2026, sequence: 3, tenantId: "t1" });
    expect(data.number).toEqual(expect.stringContaining("3"));
    expect(res).toMatchObject({ id: "n1", number: "AV-2026-0003" });
  });

  it("issue : build renvoie null => aucun avoir créé", async () => {
    saleCreditNote.findMany.mockResolvedValue([]);
    tx.$queryRaw.mockResolvedValue([]);
    expect(await repo.issue(invoice, () => null)).toBeNull();
    expect(saleCreditNote.create).not.toHaveBeenCalled();
  });

  it("find/list filtrent par tenant ou acheteur", async () => {
    saleCreditNote.findFirst.mockResolvedValueOnce(rec()).mockResolvedValueOnce(null).mockResolvedValueOnce(rec()).mockResolvedValueOnce(null);
    expect(await repo.findByIdForTenant("t1", "n1")).not.toBeNull();
    expect(saleCreditNote.findFirst).toHaveBeenLastCalledWith({ where: { id: "n1", tenantId: "t1" } });
    expect(await repo.findByIdForTenant("t2", "n1")).toBeNull();
    expect(await repo.findByIdForBuyer("u1", "n1")).not.toBeNull();
    expect(saleCreditNote.findFirst).toHaveBeenLastCalledWith({ where: { id: "n1", buyerUserId: "u1" } });
    expect(await repo.findByIdForBuyer("u2", "n1")).toBeNull();
    saleCreditNote.findMany.mockResolvedValue([rec()]);
    await repo.listForTenant("t1", 50);
    expect(saleCreditNote.findMany).toHaveBeenLastCalledWith({ where: { tenantId: "t1" }, orderBy: { issuedAt: "desc" }, take: 50 });
    await repo.listForBuyer("u1");
    expect(saleCreditNote.findMany).toHaveBeenLastCalledWith({ where: { buyerUserId: "u1" }, orderBy: { issuedAt: "desc" } });
  });

  it("transmission : due, save, requeue, compteurs, liste par statut", async () => {
    const now = new Date();
    saleCreditNote.findMany.mockResolvedValue([rec()]);
    await repo.listDueForTransmission(now, 5);
    expect(saleCreditNote.findMany.mock.calls[0][0].where).toEqual({
      einvoiceStatus: "PENDING", OR: [{ einvoiceNextAttemptAt: null }, { einvoiceNextAttemptAt: { lte: now } }],
    });
    await repo.saveTransmission("n1", { status: "REJECTED", reference: null, error: "e", attempts: 2, nextAttemptAt: null, submittedAt: null } as never);
    expect(saleCreditNote.update).toHaveBeenCalledWith({
      where: { id: "n1" },
      data: { einvoiceStatus: "REJECTED", einvoiceReference: null, einvoiceError: "e", einvoiceAttempts: 2, einvoiceNextAttemptAt: null, einvoiceSubmittedAt: null },
    });
    saleCreditNote.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect(await repo.requeue("n1", now)).toBe(true);
    expect(await repo.requeue("n1", now)).toBe(false);
    expect(saleCreditNote.updateMany.mock.calls[0][0].where).toEqual({ id: "n1", einvoiceStatus: "REJECTED" });
    saleCreditNote.groupBy.mockResolvedValue([{ einvoiceStatus: "PENDING", _count: { _all: 2 } }]);
    expect(await repo.countByEInvoiceStatus()).toEqual({ PENDING: 2 });
    await repo.listByEInvoiceStatus("REJECTED", 9);
    expect(saleCreditNote.findMany).toHaveBeenLastCalledWith({ where: { einvoiceStatus: "REJECTED" }, orderBy: { createdAt: "desc" }, take: 9 });
  });
});
