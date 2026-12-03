import type { SaleInvoice } from "../domain/sale-invoice";

import {
  formatMoney,
  PdfKitSaleInvoiceRendererAdapter,
} from "./pdfkit-sale-invoice-renderer.adapter";

const invoice: SaleInvoice = {
  id: "i1",
  tenantId: "t1",
  paymentId: "p1",
  enrollmentId: "e1",
  buyerUserId: "u1",
  year: 2026,
  sequence: 7,
  number: "FV-2026-000007",
  issuedAt: new Date("2026-03-01T10:00:00.000Z"),
  currency: "XOF",
  netAmount: 10_000,
  vatAmount: 1_800,
  vatRateBp: 1800,
  vatMode: "INCLUSIVE",
  vatLegalNote: "N° TVA CI-123",
  totalAmount: 11_800,
  description: "Formation : Leadership",
  sellerName: "Académie Test SARL",
  sellerTaxId: "NIF-1",
  sellerRccm: "RCCM-1",
  sellerAddress: "Abidjan",
  buyerName: "Awa Kone",
  buyerEmail: "awa@example.com",
  buyerTaxId: null,
  buyerAddress: null,
  einvoiceStatus: "NOT_TRANSMITTED",
  einvoiceReference: null,
  einvoiceError: null,
  einvoiceAttempts: 0,
  einvoiceNextAttemptAt: null,
};

describe("formatMoney", () => {
  it("sépare les milliers par une espace ordinaire", () => {
    expect(formatMoney(1_234_567, "XOF")).toBe("1 234 567 XOF");
    expect(formatMoney(0, "XOF")).toBe("0 XOF");
  });
});

describe("PdfKitSaleInvoiceRendererAdapter", () => {
  const renderer = new PdfKitSaleInvoiceRendererAdapter();

  it("produit un PDF valide", async () => {
    const pdf = await renderer.render(invoice);
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(1_000);
  });

  it("rend un acheteur et une formation dans d'autres alphabets (arabe, chinois) sans erreur", async () => {
    const pdf = await renderer.render({
      ...invoice,
      buyerName: "أحمد بن علي",
      description: "Formation : 领导力 مقدمة في القيادة",
    });
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });

  it("rend une facture sans TVA, sans identifiants fiscaux et avec une référence électronique", async () => {
    const pdf = await renderer.render({
      ...invoice,
      vatRateBp: 0,
      vatAmount: 0,
      netAmount: 11_800,
      vatLegalNote: null,
      sellerTaxId: null,
      sellerRccm: null,
      sellerAddress: null,
      buyerEmail: null,
      einvoiceReference: "DGI-42",
    });
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });
});
