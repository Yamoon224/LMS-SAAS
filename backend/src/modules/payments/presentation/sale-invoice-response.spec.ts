import { toAdminSaleCreditNoteResponse, toAdminSaleInvoiceResponse, toSaleCreditNoteResponse, toSaleInvoiceResponse } from "./sale-invoice-response";

describe("sale-invoice-response", () => {
  const invoice = { id: "i", tenantId: "t", paymentId: "p", number: "N", sellerTaxId: "NIF", einvoiceAttempts: 2, providerRef: "secret" } as never;
  const note = { id: "n", tenantId: "t", invoiceId: "i", invoiceNumber: "N", einvoiceError: "e", raw: "x" } as never;

  it("vue publique de facture sans tenantId ni champs non listés", () => {
    const r = toSaleInvoiceResponse(invoice);
    expect(r).toMatchObject({ id: "i", paymentId: "p", number: "N" });
    expect(r).not.toHaveProperty("tenantId");
    expect(r).not.toHaveProperty("providerRef");
  });

  it("vue admin de facture ajoute tenant et e-facture", () => {
    expect(toAdminSaleInvoiceResponse(invoice)).toMatchObject({ id: "i", tenantId: "t", sellerTaxId: "NIF", einvoiceAttempts: 2 });
  });

  it("avoirs : vue publique et admin", () => {
    const r = toSaleCreditNoteResponse(note);
    expect(r).toMatchObject({ id: "n", invoiceId: "i", invoiceNumber: "N" });
    expect(r).not.toHaveProperty("tenantId");
    expect(r).not.toHaveProperty("raw");
    expect(toAdminSaleCreditNoteResponse(note)).toMatchObject({ tenantId: "t", einvoiceError: "e" });
  });
});
