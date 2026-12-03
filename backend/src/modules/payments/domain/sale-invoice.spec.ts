import { buildSaleInvoiceNumber, isSaleInvoiceable } from "./sale-invoice";

describe("buildSaleInvoiceNumber", () => {
  it("complète la séquence à 6 chiffres avec l'année", () => {
    expect(buildSaleInvoiceNumber(2026, 1)).toBe("FV-2026-000001");
    expect(buildSaleInvoiceNumber(2026, 42)).toBe("FV-2026-000042");
    expect(buildSaleInvoiceNumber(2027, 1_234_567)).toBe("FV-2027-1234567");
  });
});

describe("isSaleInvoiceable", () => {
  it("n'accepte que les paiements de formation rattachés à une inscription", () => {
    expect(isSaleInvoiceable({ type: "COURSE_ENROLLMENT", enrollmentId: "e1" })).toBe(true);
    expect(isSaleInvoiceable({ type: "COURSE_ENROLLMENT", enrollmentId: null })).toBe(false);
    expect(isSaleInvoiceable({ type: "SUBSCRIPTION", enrollmentId: null })).toBe(false);
    expect(isSaleInvoiceable({ type: "CREDIT_PURCHASE", enrollmentId: null })).toBe(false);
  });
});
