import { describe, expect, it } from "vitest";

import { formatVatRate, saleInvoiceSchema } from "./sale-invoice.schema";

describe("saleInvoiceSchema", () => {
  const valid = {
    id: "i1",
    paymentId: "p1",
    number: "FV-2026-000001",
    issuedAt: "2026-03-01T10:00:00.000Z",
    description: "Formation : Leadership",
    currency: "XOF",
    netAmount: 10000,
    vatAmount: 1800,
    vatRateBp: 1800,
    totalAmount: 11800,
    sellerName: "Académie",
    buyerName: "Awa Kone",
    einvoiceStatus: "NOT_TRANSMITTED",
  };

  it("accepte une facture et convertit la date", () => {
    const parsed = saleInvoiceSchema.parse(valid);
    expect(parsed.issuedAt).toBeInstanceOf(Date);
    expect(parsed.totalAmount).toBe(11800);
  });

  it("refuse un statut de transmission inconnu", () => {
    expect(saleInvoiceSchema.safeParse({ ...valid, einvoiceStatus: "INCONNU" }).success).toBe(
      false,
    );
  });
});

describe("formatVatRate", () => {
  it("formate les points de base", () => {
    expect(formatVatRate(1800)).toBe("18 %");
    expect(formatVatRate(550)).toBe("5,5 %");
    expect(formatVatRate(0)).toBe("0 %");
  });
});
