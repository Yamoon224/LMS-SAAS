import { PdfKitPayoutStatementRendererAdapter } from "./pdfkit-payout-statement-renderer.adapter";

const base = {
  number: "REL-ABCD1234",
  tenantName: "Acme Formation",
  amount: 125000,
  currency: "XOF",
  destinationType: "BANK" as const,
  accountName: "Acme SARL",
  accountNumberMasked: "••••5678",
  requestedAt: new Date("2026-01-01T00:00:00Z"),
  executedAt: new Date("2026-01-05T00:00:00Z"),
};

describe("PdfKitPayoutStatementRendererAdapter", () => {
  const adapter = new PdfKitPayoutStatementRendererAdapter();

  it("produit un PDF sans ventilation (dates inconnues, mobile money)", async () => {
    const buffer = await adapter.render({ ...base, destinationType: "MOBILE_MONEY", requestedAt: null, executedAt: null });
    expect(buffer.subarray(0, 5).toString()).toBe("%PDF-");
    expect(buffer.length).toBeGreaterThan(500);
  });

  it("produit un PDF plus riche avec ventilation complète", async () => {
    const plain = await adapter.render(base);
    const detailed = await adapter.render({
      ...base,
      breakdown: { salesCount: 3, gross: 150000, commission: 15000, feeChargedToTenant: 3000, unallocated: 2000, net: 130000, deductions: 5000 } as never,
    });
    expect(detailed.subarray(0, 4).toString()).toBe("%PDF");
    expect(detailed.length).toBeGreaterThan(plain.length);
  });

  it("ventilation sans lignes optionnelles", async () => {
    const buffer = await adapter.render({
      ...base,
      breakdown: { salesCount: 1, gross: 100, commission: 10, feeChargedToTenant: 0, unallocated: 0, net: 90, deductions: 0 } as never,
    });
    expect(buffer.subarray(0, 4).toString()).toBe("%PDF");
  });
});
