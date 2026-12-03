import { StreamableFile } from "@nestjs/common";
import { PERMISSIONS_KEY, SKIP_SUBSCRIPTION_CHECK_KEY } from "@shared/decorators";

import { AdminComplianceController, BusinessSaleInvoicesController, PublicSaleInvoicesController } from "./sale-invoices.controllers";

const permsOf = (c: { prototype: object }, m: string) => Reflect.getMetadata(PERMISSIONS_KEY, (c.prototype as Record<string, object>)[m]!);
const pdf = { filename: "a.pdf", content: Buffer.from("%PDF-1") };
const inv = { id: "i", tenantId: "t", paymentId: "p", number: "N", totalAmount: 10 };
const note = { id: "n", tenantId: "t", invoiceId: "i", number: "AV", totalAmount: 5 };

function expectPdf(res: unknown) {
  expect(res).toBeInstanceOf(StreamableFile);
  expect((res as StreamableFile).getHeaders()).toMatchObject({ type: "application/pdf", disposition: 'attachment; filename="a.pdf"' });
}

describe("PublicSaleInvoicesController", () => {
  const queries = { forBuyer: jest.fn(), pdfForBuyer: jest.fn() };
  const notes = { forBuyer: jest.fn(), pdfForBuyer: jest.fn() };
  const c = new PublicSaleInvoicesController(queries as never, notes as never);
  const user = { userId: "u1" } as never;
  beforeEach(() => jest.resetAllMocks());

  it("liste factures et avoirs de l'acheteur (vue publique sans tenantId)", async () => {
    queries.forBuyer.mockResolvedValue([inv]);
    notes.forBuyer.mockResolvedValue([note]);
    const invoices = await c.list(user);
    const cn = await c.listCreditNotes(user);
    expect(queries.forBuyer).toHaveBeenCalledWith("u1");
    expect(notes.forBuyer).toHaveBeenCalledWith("u1");
    expect(invoices[0]).toMatchObject({ id: "i", number: "N" });
    expect(invoices[0]).not.toHaveProperty("tenantId");
    expect(cn[0]).toMatchObject({ id: "n", number: "AV" });
    expect(cn[0]).not.toHaveProperty("tenantId");
  });

  it("télécharge les PDF pour l'acheteur", async () => {
    queries.pdfForBuyer.mockResolvedValue(pdf);
    notes.pdfForBuyer.mockResolvedValue(pdf);
    expectPdf(await c.download(user, "i"));
    expectPdf(await c.downloadCreditNote(user, "n"));
    expect(queries.pdfForBuyer).toHaveBeenCalledWith("u1", "i");
    expect(notes.pdfForBuyer).toHaveBeenCalledWith("u1", "n");
  });

  it("propage les erreurs", async () => {
    queries.pdfForBuyer.mockRejectedValue(new Error("nf"));
    await expect(c.download(user, "i")).rejects.toThrow("nf");
  });

  it("permissions", () => {
    for (const m of ["list", "download", "listCreditNotes", "downloadCreditNote"])
      expect(permsOf(PublicSaleInvoicesController, m)).toEqual(["learner.view-own-enrollments"]);
  });
});

describe("BusinessSaleInvoicesController", () => {
  const queries = { forTenant: jest.fn(), pdfForTenant: jest.fn() };
  const notes = { forTenant: jest.fn(), pdfForTenant: jest.fn() };
  const c = new BusinessSaleInvoicesController(queries as never, notes as never);
  beforeEach(() => jest.resetAllMocks());

  it("filtre par tenant", async () => {
    queries.forTenant.mockResolvedValue([inv]);
    notes.forTenant.mockResolvedValue([note]);
    expect((await c.list("t1"))[0]!.id).toBe("i");
    expect((await c.listCreditNotes("t1"))[0]!.id).toBe("n");
    expect(queries.forTenant).toHaveBeenCalledWith("t1");
    expect(notes.forTenant).toHaveBeenCalledWith("t1");
  });

  it("PDF par tenant", async () => {
    queries.pdfForTenant.mockResolvedValue(pdf);
    notes.pdfForTenant.mockResolvedValue(pdf);
    expectPdf(await c.download("t1", "i"));
    expectPdf(await c.downloadCreditNote("t1", "n"));
    expect(queries.pdfForTenant).toHaveBeenCalledWith("t1", "i");
    expect(notes.pdfForTenant).toHaveBeenCalledWith("t1", "n");
  });

  it("sécurité", () => {
    for (const m of ["list", "download", "listCreditNotes", "downloadCreditNote"])
      expect(permsOf(BusinessSaleInvoicesController, m)).toEqual(["subscriptions.manage"]);
    expect(Reflect.getMetadata(SKIP_SUBSCRIPTION_CHECK_KEY, BusinessSaleInvoicesController)).toBe(true);
  });
});

describe("AdminComplianceController", () => {
  const get = { execute: jest.fn(), defaults: jest.fn() };
  const update = { execute: jest.fn() };
  const einvoices = { overview: jest.fn(), list: jest.fn(), listCreditNotes: jest.fn(), retransmit: jest.fn() };
  const c = new AdminComplianceController(get as never, update as never, einvoices as never);
  beforeEach(() => jest.resetAllMocks());

  it("get renvoie réglages et défauts", async () => {
    get.execute.mockResolvedValue({ s: 1 });
    get.defaults.mockReturnValue({ d: 1 });
    expect(await c.get()).toEqual({ settings: { s: 1 }, defaults: { d: 1 } });
  });

  it("update copie tax/refund et passe l'admin", async () => {
    update.execute.mockResolvedValue({ s: 2 });
    expect(await c.update({ tax: { a: 1 }, refund: { b: 2 } } as never, { userId: "adm" } as never)).toEqual({ settings: { s: 2 } });
    expect(update.execute).toHaveBeenCalledWith({ tax: { a: 1 }, refund: { b: 2 } }, "adm");
    await c.update({} as never, { userId: "adm" } as never);
    expect(update.execute).toHaveBeenLastCalledWith({ tax: undefined, refund: undefined }, "adm");
  });

  it("overview fusionne factures et avoirs, statut REJECTED par défaut", async () => {
    einvoices.overview.mockResolvedValue({ counts: { REJECTED: 2 } });
    einvoices.list.mockResolvedValue([inv]);
    einvoices.listCreditNotes.mockResolvedValue([note]);
    const res = await c.overview({} as never);
    expect(einvoices.list).toHaveBeenCalledWith("REJECTED");
    expect(einvoices.listCreditNotes).toHaveBeenCalledWith("REJECTED");
    expect(res).toMatchObject({ counts: { REJECTED: 2 } });
    expect(res.items.map((i) => i.documentType)).toEqual(["INVOICE", "CREDIT_NOTE"]);
    await c.overview({ status: "FAILED" } as never);
    expect(einvoices.list).toHaveBeenLastCalledWith("FAILED");
  });

  it("retransmit délègue", async () => {
    einvoices.retransmit.mockResolvedValue(undefined);
    expect(await c.retransmit("i")).toBeUndefined();
    expect(einvoices.retransmit).toHaveBeenCalledWith("i");
    expect(Reflect.getMetadata("__httpCode__", AdminComplianceController.prototype.retransmit)).toBe(204);
  });

  it("permissions", () => {
    for (const m of ["get", "update", "overview", "retransmit"])
      expect(permsOf(AdminComplianceController, m)).toEqual(["finance-settings.manage"]);
  });
});
