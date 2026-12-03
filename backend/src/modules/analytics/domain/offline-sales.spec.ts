import { summarizeOfflineSales } from "./offline-sales";
import type { OfflineSaleRow } from "./offline-sales";

const row = (
  status: OfflineSaleRow["status"],
  declaredAmount: number,
  currency = "XOF",
): OfflineSaleRow => ({
  enrollmentId: `e-${status}-${declaredAmount}`,
  tenantId: "t1",
  tenantName: "Acme",
  courseTitle: "Cours",
  learnerName: "Awa Diop",
  learnerEmail: "awa@example.com",
  status,
  reference: null,
  declaredAmount,
  currency,
  refusalReason: null,
  createdAt: new Date("2026-12-01T00:00:00Z"),
});

describe("summarizeOfflineSales", () => {
  it("sépare ventes confirmées, en attente et refusées, par devise", () => {
    const totals = summarizeOfflineSales([
      row("ACTIVE", 10000),
      row("COMPLETED", 5000),
      row("PENDING_VALIDATION", 3000),
      row("REFUSED", 9999),
      row("ACTIVE", 20, "EUR"),
    ]);
    expect(totals).toEqual([
      {
        currency: "XOF",
        confirmedCount: 2,
        confirmedAmount: 15000,
        pendingCount: 1,
        pendingAmount: 3000,
        refusedCount: 1,
      },
      {
        currency: "EUR",
        confirmedCount: 1,
        confirmedAmount: 20,
        pendingCount: 0,
        pendingAmount: 0,
        refusedCount: 0,
      },
    ]);
  });

  it("renvoie une liste vide sans ventes", () => {
    expect(summarizeOfflineSales([])).toEqual([]);
  });
});
