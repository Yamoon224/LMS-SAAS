import { DEFAULT_REFUND_RULES } from "./compliance-settings";
import { adviseRefund } from "./refund-advice";
import type { RefundAdviceInput } from "./refund-advice";

const DAY = 24 * 60 * 60 * 1000;
const paidAt = new Date("2026-03-01T10:00:00.000Z");

function input(overrides: Partial<RefundAdviceInput> = {}): RefundAdviceInput {
  return {
    paymentStatus: "SUCCEEDED",
    paymentAmount: 20_000,
    alreadyRefundedAmount: 0,
    requestedAmount: 20_000,
    paidAt,
    evaluatedAt: new Date(paidAt.getTime() + 2 * DAY),
    completedLessons: 1,
    totalLessons: 20,
    submittedAssessmentAttempts: 0,
    certificateIssued: false,
    learnerRefundsLast12Months: 0,
    ...overrides,
  };
}

const advise = (overrides: Partial<RefundAdviceInput> = {}, rules = DEFAULT_REFUND_RULES) =>
  adviseRefund(input(overrides), rules);
const failedCodes = (overrides: Partial<RefundAdviceInput>, rules = DEFAULT_REFUND_RULES) =>
  adviseRefund(input(overrides), rules)
    .checks.filter((check) => !check.ok)
    .map((check) => check.code);

describe("adviseRefund : recommandation", () => {
  it("recommande APPROUVER quand tous les contrôles passent", () => {
    const advice = advise();
    expect(advice.recommendation).toBe("APPROUVER");
    expect(advice.failedReasons).toEqual([]);
    expect(advice.checks).toHaveLength(8);
  });

  it("recommande REFUSER si le paiement n'est pas confirmé", () => {
    expect(advise({ paymentStatus: "PENDING" }).recommendation).toBe("REFUSER");
    expect(failedCodes({ paymentStatus: "FAILED" })).toContain("PAYMENT_CONFIRMED");
  });

  it("recommande REFUSER si le paiement est déjà intégralement remboursé", () => {
    const advice = advise({ paymentStatus: "REFUNDED" });
    expect(advice.recommendation).toBe("REFUSER");
    expect(failedCodes({ paymentStatus: "REFUNDED" })).toContain("NOT_ALREADY_REFUNDED");
  });

  it("recommande REFUSER si le montant demandé dépasse le solde remboursable (plafond cumulé sur le paiement)", () => {
    const advice = advise({
      paymentStatus: "PARTIALLY_REFUNDED",
      alreadyRefundedAmount: 5_000,
      requestedAmount: 20_000,
    });
    expect(advice.recommendation).toBe("REFUSER");
    expect(advice.checks.find((check) => check.code === "AMOUNT_WITHIN_PAID")?.ok).toBe(false);
  });

  it("accepte un montant partiel égal au solde restant", () => {
    expect(
      advise({
        paymentStatus: "PARTIALLY_REFUNDED",
        alreadyRefundedAmount: 5_000,
        requestedAmount: 15_000,
      }).recommendation,
    ).toBe("APPROUVER");
  });

  it("refuse un montant nul ou supérieur au montant payé", () => {
    expect(advise({ requestedAmount: 0 }).recommendation).toBe("REFUSER");
    expect(advise({ requestedAmount: 20_001 }).recommendation).toBe("REFUSER");
  });

  it("recommande REVUE_MANUELLE (jamais un refus automatique) quand seul un critère de politique échoue", () => {
    expect(advise({ evaluatedAt: new Date(paidAt.getTime() + 8 * DAY) }).recommendation).toBe(
      "REVUE_MANUELLE",
    );
    expect(advise({ completedLessons: 10 }).recommendation).toBe("REVUE_MANUELLE");
    expect(advise({ submittedAssessmentAttempts: 1 }).recommendation).toBe("REVUE_MANUELLE");
    expect(advise({ certificateIssued: true }).recommendation).toBe("REVUE_MANUELLE");
    expect(advise({ learnerRefundsLast12Months: 3 }).recommendation).toBe("REVUE_MANUELLE");
  });

  it("un échec bloquant l'emporte sur les échecs de politique", () => {
    expect(advise({ paymentStatus: "PENDING", certificateIssued: true }).recommendation).toBe(
      "REFUSER",
    );
  });
});

describe("adviseRefund : bornes", () => {
  it("accepte exactement 7 jours, refuse 7 jours et 1 ms", () => {
    expect(failedCodes({ evaluatedAt: new Date(paidAt.getTime() + 7 * DAY) })).toEqual([]);
    expect(failedCodes({ evaluatedAt: new Date(paidAt.getTime() + 7 * DAY + 1) })).toEqual([
      "WITHIN_DELAY",
    ]);
  });

  it("exige une progression STRICTEMENT inférieure à la limite (exactement 20 % échoue), en entiers", () => {
    expect(failedCodes({ completedLessons: 4, totalLessons: 20 })).toEqual([
      "PROGRESS_BELOW_LIMIT",
    ]);
    expect(failedCodes({ completedLessons: 3, totalLessons: 20 })).toEqual([]);
  });

  it("considère une formation sans leçon comme une progression nulle", () => {
    expect(failedCodes({ completedLessons: 0, totalLessons: 0 })).toEqual([]);
  });

  it("applique les règles paramétrées, pas des constantes", () => {
    const loose = { maxDays: 30, maxProgressPercent: 50, maxPerLearnerYear: 10 };
    expect(
      failedCodes(
        {
          evaluatedAt: new Date(paidAt.getTime() + 20 * DAY),
          completedLessons: 8,
          learnerRefundsLast12Months: 5,
        },
        loose,
      ),
    ).toEqual([]);
    const strict = { maxDays: 0, maxProgressPercent: 0, maxPerLearnerYear: 0 };
    expect(advise({ completedLessons: 0, totalLessons: 20 }, strict).recommendation).toBe(
      "REVUE_MANUELLE",
    );
  });

  it("le plafond par apprenant échoue exactement au plafond atteint", () => {
    expect(failedCodes({ learnerRefundsLast12Months: 2 })).toEqual([]);
    expect(failedCodes({ learnerRefundsLast12Months: 3 })).toEqual(["LEARNER_CAP_NOT_REACHED"]);
  });
});
