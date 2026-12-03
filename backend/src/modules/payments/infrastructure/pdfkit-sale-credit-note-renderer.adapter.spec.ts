import type { SaleCreditNote } from "../domain/sale-credit-note";
import type { SaleInvoice } from "../domain/sale-invoice";

import { PdfKitSaleCreditNoteRendererAdapter } from "./pdfkit-sale-credit-note-renderer.adapter";

const invoice = {
  id: "i1",
  tenantId: "t1",
  paymentId: "p1",
  number: "FV-2026-000012",
  description: "Formation : Leadership",
  sellerName: "Académie Test SARL",
  sellerTaxId: "NIF-1",
  sellerRccm: "RCCM-1",
  sellerAddress: "Abidjan",
  buyerName: "أحمد بن علي",
  buyerEmail: "ahmed@example.com",
  buyerTaxId: "CI-123",
  buyerAddress: "Plateau, Abidjan",
  vatMode: "INCLUSIVE",
  vatLegalNote: "N° TVA 99",
} as unknown as SaleInvoice;

const note = {
  id: "n1",
  invoiceNumber: "FV-2026-000012",
  number: "AV-2026-000001",
  issuedAt: new Date("2026-04-02T09:00:00.000Z"),
  currency: "XOF",
  netAmount: 5_000,
  vatAmount: 900,
  vatRateBp: 1_800,
  totalAmount: 5_900,
  reason: "Demande de l'apprenant",
  einvoiceReference: null,
} as unknown as SaleCreditNote;

describe("PdfKitSaleCreditNoteRendererAdapter", () => {
  it("produit un PDF valide pour un avoir, y compris avec un nom d'acheteur en arabe", async () => {
    const pdf = await new PdfKitSaleCreditNoteRendererAdapter().render(note, invoice);
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(1_000);
  });
});
