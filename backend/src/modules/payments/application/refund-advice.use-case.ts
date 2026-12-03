import { Inject, Injectable, Logger } from "@nestjs/common";

import { adviseRefund } from "../domain/refund-advice";
import type { RefundAdvice } from "../domain/refund-advice";
import { REFUND_ELIGIBILITY_DATA } from "../domain/refund-eligibility";
import type { RefundEligibilityDataPort } from "../domain/refund-eligibility";
import type { RefundRequest } from "../domain/refund-request";
import { REFUND_ADVICE_CONTEXT } from "../domain/sale-invoice.ports";
import type { RefundAdviceContextPort } from "../domain/sale-invoice.ports";

import { GetComplianceSettingsUseCase } from "./compliance-settings.use-cases";
import { ListRefundRequestsUseCase } from "./refund-requests.use-cases";

export interface RefundRequestWithAdvice {
  request: RefundRequest;
  /** Null pour une demande déjà tranchée (REFUNDED, REJECTED) : aucune aide à la décision n'est utile. */
  advice: RefundAdvice | null;
}

/**
 * Contrôles automatiques des demandes de remboursement. Produit une RECOMMANDATION (APPROUVER, REFUSER ou
 * REVUE_MANUELLE) pour les demandes en cours : aucune décision ni exécution n'est jamais déclenchée ici. Fail-closed :
 * si une donnée nécessaire est indisponible, la recommandation est REVUE_MANUELLE.
 */
@Injectable()
export class RefundAdviceUseCase {
  private readonly logger = new Logger(RefundAdviceUseCase.name);

  constructor(
    private readonly listRequests: ListRefundRequestsUseCase,
    private readonly getSettings: GetComplianceSettingsUseCase,
    @Inject(REFUND_ADVICE_CONTEXT) private readonly context: RefundAdviceContextPort,
    @Inject(REFUND_ELIGIBILITY_DATA) private readonly eligibilityData: RefundEligibilityDataPort,
  ) {}

  async forTenant(tenantId: string): Promise<RefundRequestWithAdvice[]> {
    return this.attach(await this.listRequests.forTenant(tenantId));
  }

  async byStatus(status: RefundRequest["status"]): Promise<RefundRequestWithAdvice[]> {
    return this.attach(await this.listRequests.byStatus(status));
  }

  private async attach(
    requests: RefundRequest[],
    now: Date = new Date(),
  ): Promise<RefundRequestWithAdvice[]> {
    const open = requests.filter(
      (request) => request.status === "REQUESTED" || request.status === "ACCEPTED",
    );
    if (open.length === 0) return requests.map((request) => ({ request, advice: null }));

    const [{ refund: rules }, contexts] = await Promise.all([
      this.getSettings.execute(now),
      this.context.loadMany(
        open.map((request) => ({
          id: request.id,
          paymentId: request.paymentId,
          learnerUserId: request.learnerUserId,
        })),
        now,
      ),
    ]);

    const advice = new Map<string, RefundAdvice>();
    for (const request of open) {
      const ctx = contexts.get(request.id);
      const data = request.enrollmentId ? await this.loadEligibility(request.enrollmentId) : null;
      if (!ctx || !data) {
        advice.set(request.id, unavailableAdvice());
        continue;
      }
      advice.set(
        request.id,
        adviseRefund(
          {
            ...ctx,
            requestedAmount: request.amount,
            paidAt: request.paidAt,
            // Le délai se juge à la date de la DEMANDE : la lenteur de l'examen ne pénalise pas l'apprenant.
            evaluatedAt: request.requestedAt,
            ...data,
          },
          rules,
        ),
      );
    }
    return requests.map((request) => ({ request, advice: advice.get(request.id) ?? null }));
  }

  private async loadEligibility(enrollmentId: string) {
    try {
      return await this.eligibilityData.load(enrollmentId);
    } catch (error) {
      this.logger.warn(
        `Données de progression indisponibles pour ${enrollmentId} : ${String(error)}`,
      );
      return null;
    }
  }
}

function unavailableAdvice(): RefundAdvice {
  const reason = "Données de contrôle indisponibles : examen manuel nécessaire.";
  return { recommendation: "REVUE_MANUELLE", checks: [], failedReasons: [reason] };
}
