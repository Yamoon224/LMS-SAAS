import { DEFAULT_REFUND_THRESHOLDS, evaluateRefundEligibility } from "./refund-eligibility";
import type { RefundEligibilityInput } from "./refund-eligibility";

const DAY = 24 * 60 * 60 * 1000;
const paidAt = new Date("2026-03-01T10:00:00.000Z");

const base = (overrides: Partial<RefundEligibilityInput> = {}): RefundEligibilityInput => ({
  paidAt,
  requestedAt: new Date(paidAt.getTime() + 10 * DAY),
  completedLessons: 5,
  totalLessons: 20,
  submittedAssessmentAttempts: 0,
  certificateIssued: false,
  ...overrides,
});

describe("evaluateRefundEligibility : seuils paramétrables", () => {
  it("garde la politique 7 jours et moins de 20 % sans paramètre (comportement inchangé)", () => {
    expect(DEFAULT_REFUND_THRESHOLDS).toEqual({ maxDays: 7, maxProgressPercent: 20 });
    const result = evaluateRefundEligibility(base());
    expect(result.withinWindow).toBe(false);
    expect(result.progressBelowLimit).toBe(false);
    expect(result.eligible).toBe(false);
  });

  it("élargit la fenêtre et la progression quand l'Admin les paramètre", () => {
    const result = evaluateRefundEligibility(base(), { maxDays: 14, maxProgressPercent: 30 });
    expect(result).toMatchObject({ withinWindow: true, progressBelowLimit: true, eligible: true });
  });

  it("durcit la politique : un délai de 0 jour exclut dès le lendemain", () => {
    const result = evaluateRefundEligibility(
      base({ requestedAt: new Date(paidAt.getTime() + DAY), completedLessons: 0 }),
      {
        maxDays: 0,
        maxProgressPercent: 20,
      },
    );
    expect(result.withinWindow).toBe(false);
    expect(result.eligible).toBe(false);
  });
});
