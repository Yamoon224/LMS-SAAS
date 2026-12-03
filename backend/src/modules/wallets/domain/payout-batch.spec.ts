import { Payout } from "./payout.entity";
import { buildPayoutBatch, csvCell, payoutBatchToCsv } from "./payout-batch";
import { PayoutStatus } from "./payout-status";

function payout(
  id: string,
  tenantId: string,
  amount: number,
  currency = "XOF",
  accountName = "Awa Diop",
): Payout {
  return Payout.fromPersistence({
    id,
    tenantId,
    amount,
    currency,
    status: PayoutStatus.APPROVED,
    destination: { type: "MOBILE_MONEY", accountNumber: "+221770000000", accountName },
    validatedByUserId: "u1",
    approvedByUserId: "u2",
    proofUrl: null,
    rejectionReason: null,
    requestedAt: new Date("2026-12-01T10:00:00Z"),
  });
}

describe("payout-batch", () => {
  it("totalise par devise sans jamais les mélanger", () => {
    const batch = buildPayoutBatch(
      [payout("p1", "t1", 10000), payout("p2", "t2", 5000), payout("p3", "t1", 7, "EUR")],
      new Map([["t1", "Acme"]]),
    );
    expect(batch.totals).toEqual([
      { currency: "XOF", count: 2, amount: 15000 },
      { currency: "EUR", count: 1, amount: 7 },
    ]);
    expect(batch.lines[1]?.tenantName).toBe("t2");
  });

  it("neutralise l'injection de formule et échappe les cellules", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell('a;"b"')).toBe('"a;""b"""');
    expect(csvCell(42)).toBe("42");
  });

  it("produit un CSV avec BOM, en-tête et une ligne par reversement", () => {
    const csv = payoutBatchToCsv(
      buildPayoutBatch([payout("p1", "t1", 10000, "XOF", "=cmd")], new Map([["t1", "Acme"]])),
    );
    const lines = csv.replace("﻿", "").trim().split("\r\n");
    expect(csv.startsWith("﻿")).toBe(true);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toBe("p1;Acme;10000;XOF;MOBILE_MONEY;'=cmd;'+221770000000;2026-12-01");
  });
});
