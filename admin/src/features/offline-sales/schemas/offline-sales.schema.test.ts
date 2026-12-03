import { describe, expect, it } from "vitest";

import { offlineSalesRegisterSchema } from "./offline-sales.schema";

describe("offlineSalesRegisterSchema", () => {
  it("accepte une réponse du backend", () => {
    const parsed = offlineSalesRegisterSchema.parse({
      rows: [
        {
          enrollmentId: "e1",
          tenantId: "t1",
          tenantName: "Acme",
          courseTitle: "Cours",
          learnerName: "Awa Diop",
          learnerEmail: "awa@example.com",
          status: "PENDING_VALIDATION",
          reference: null,
          declaredAmount: 10000,
          currency: "XOF",
          refusalReason: null,
          createdAt: "2026-12-01T00:00:00.000Z",
        },
      ],
      totals: [
        {
          currency: "XOF",
          confirmedCount: 0,
          confirmedAmount: 0,
          pendingCount: 1,
          pendingAmount: 10000,
          refusedCount: 0,
        },
      ],
    });
    expect(parsed.rows).toHaveLength(1);
  });

  it("refuse un statut inconnu", () => {
    expect(() =>
      offlineSalesRegisterSchema.parse({ rows: [{ status: "AUTRE" }], totals: [] }),
    ).toThrow();
  });
});
