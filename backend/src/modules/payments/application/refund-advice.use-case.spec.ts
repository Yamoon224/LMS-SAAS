import { DEFAULT_COMPLIANCE_SETTINGS } from "../domain/compliance-settings";
import type {
  RefundEligibilityData,
  RefundEligibilityDataPort,
} from "../domain/refund-eligibility";
import type { RefundRequest, RefundRequestStatus } from "../domain/refund-request";
import type { RefundAdviceContext, RefundAdviceContextPort } from "../domain/sale-invoice.ports";

import type { GetComplianceSettingsUseCase } from "./compliance-settings.use-cases";
import { RefundAdviceUseCase } from "./refund-advice.use-case";
import type { ListRefundRequestsUseCase } from "./refund-requests.use-cases";

const DAY = 24 * 60 * 60 * 1000;
const paidAt = new Date("2026-03-01T10:00:00.000Z");

const request = (
  id: string,
  status: RefundRequestStatus,
  overrides: Partial<RefundRequest> = {},
): RefundRequest => ({
  id,
  paymentId: `pay-${id}`,
  tenantId: "t1",
  amount: 20_000,
  currency: "XOF",
  reason: null,
  decisionNote: null,
  status,
  requestedAt: new Date(paidAt.getTime() + DAY),
  resolvedAt: null,
  enrollmentId: `enr-${id}`,
  learnerUserId: "u1",
  courseTitle: "Leadership",
  learnerName: "Awa",
  learnerEmail: "awa@example.com",
  paidAt,
  ...overrides,
});

const goodContext: RefundAdviceContext = {
  paymentStatus: "SUCCEEDED",
  paymentAmount: 20_000,
  alreadyRefundedAmount: 0,
  learnerRefundsLast12Months: 0,
};
const goodEligibility: RefundEligibilityData = {
  completedLessons: 1,
  totalLessons: 20,
  submittedAssessmentAttempts: 0,
  certificateIssued: false,
};

function setup(
  requests: RefundRequest[],
  contexts: Map<string, RefundAdviceContext>,
  eligibility: () => Promise<RefundEligibilityData>,
) {
  const list = {
    forTenant: jest.fn().mockResolvedValue(requests),
    byStatus: jest.fn().mockResolvedValue(requests),
  } as unknown as ListRefundRequestsUseCase;
  const settings = {
    execute: jest.fn().mockResolvedValue(DEFAULT_COMPLIANCE_SETTINGS),
  } as unknown as GetComplianceSettingsUseCase;
  const context: RefundAdviceContextPort = { loadMany: jest.fn().mockResolvedValue(contexts) };
  const data: RefundEligibilityDataPort = { load: jest.fn(eligibility) };
  return { useCase: new RefundAdviceUseCase(list, settings, context, data), context };
}

describe("RefundAdviceUseCase", () => {
  it("recommande APPROUVER pour une demande en cours dont tous les contrôles passent", async () => {
    const { useCase } = setup(
      [request("1", "REQUESTED")],
      new Map([["1", goodContext]]),
      async () => goodEligibility,
    );
    const [item] = await useCase.forTenant("t1");
    expect(item?.advice?.recommendation).toBe("APPROUVER");
  });

  it("juge le délai à la date de la DEMANDE, pas à celle de l'examen", async () => {
    const { useCase } = setup(
      [request("1", "REQUESTED", { requestedAt: new Date(paidAt.getTime() + 7 * DAY) })],
      new Map([["1", goodContext]]),
      async () => goodEligibility,
    );
    // Examinée bien plus tard que 7 jours après l'achat, mais demandée exactement au 7e jour : dans le délai.
    const [item] = await useCase.forTenant("t1");
    expect(item?.advice?.recommendation).toBe("APPROUVER");
  });

  it("recommande REFUSER pour un paiement déjà remboursé", async () => {
    const { useCase } = setup(
      [request("1", "ACCEPTED")],
      new Map([["1", { ...goodContext, paymentStatus: "REFUNDED" as const }]]),
      async () => goodEligibility,
    );
    const [item] = await useCase.byStatus("ACCEPTED");
    expect(item?.advice?.recommendation).toBe("REFUSER");
  });

  it("ne produit aucune recommandation pour une demande déjà tranchée, sans requête inutile", async () => {
    const { useCase, context } = setup(
      [request("1", "REFUNDED"), request("2", "REJECTED")],
      new Map(),
      async () => goodEligibility,
    );
    const items = await useCase.forTenant("t1");
    expect(items.map((item) => item.advice)).toEqual([null, null]);
    expect(context.loadMany).not.toHaveBeenCalled();
  });

  it("est fail-closed : sans données de progression, REVUE_MANUELLE", async () => {
    const { useCase } = setup(
      [request("1", "REQUESTED")],
      new Map([["1", goodContext]]),
      async () => {
        throw new Error("module indisponible");
      },
    );
    const [item] = await useCase.forTenant("t1");
    expect(item?.advice?.recommendation).toBe("REVUE_MANUELLE");
    expect(item?.advice?.failedReasons[0]).toContain("indisponibles");
  });

  it("est fail-closed : sans contexte de paiement, REVUE_MANUELLE", async () => {
    const { useCase } = setup([request("1", "REQUESTED")], new Map(), async () => goodEligibility);
    const [item] = await useCase.forTenant("t1");
    expect(item?.advice?.recommendation).toBe("REVUE_MANUELLE");
  });

  it("conserve l'ordre des demandes et ne modifie jamais leur statut", async () => {
    const requests = [
      request("1", "REQUESTED"),
      request("2", "REFUNDED"),
      request("3", "ACCEPTED"),
    ];
    const { useCase } = setup(
      requests,
      new Map([
        ["1", goodContext],
        ["3", goodContext],
      ]),
      async () => goodEligibility,
    );
    const items = await useCase.forTenant("t1");
    expect(items.map((item) => [item.request.id, item.request.status])).toEqual([
      ["1", "REQUESTED"],
      ["2", "REFUNDED"],
      ["3", "ACCEPTED"],
    ]);
    expect(items.map((item) => item.advice === null)).toEqual([false, true, false]);
  });
});
