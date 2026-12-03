import { describe, expect, it } from "vitest";

import { saleInvoiceSchema } from "../schemas/purchase.schema";

import { invoicePdfUrl } from "./purchases.api";

describe("invoicePdfUrl", () => {
  it("passe par le proxy et encode l'identifiant", () => {
    expect(invoicePdfUrl("abc-123")).toBe("/api/backend/public/payments/invoices/abc-123/pdf");
    expect(invoicePdfUrl("a/b c")).toBe("/api/backend/public/payments/invoices/a%2Fb%20c/pdf");
  });
});

describe("saleInvoiceSchema", () => {
  it("accepte une facture et ignore les champs que l'écran n'utilise pas", () => {
    const parsed = saleInvoiceSchema.parse({
      id: "i1",
      paymentId: "p1",
      number: "FV-2026-000001",
      issuedAt: "2026-03-01T10:00:00.000Z",
      totalAmount: 11800,
      currency: "XOF",
      vatAmount: 1800,
    });
    expect(parsed.number).toBe("FV-2026-000001");
    expect(parsed.paymentId).toBe("p1");
  });

  it("refuse une facture sans numéro", () => {
    expect(
      saleInvoiceSchema.safeParse({
        id: "i1",
        paymentId: "p1",
        issuedAt: "x",
        totalAmount: 1,
        currency: "XOF",
      }).success,
    ).toBe(false);
  });
});
