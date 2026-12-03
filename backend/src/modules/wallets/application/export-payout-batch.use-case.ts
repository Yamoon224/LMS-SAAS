import { TenantsFacade } from "@modules/tenants/tenants.facade";
import { Inject, Injectable } from "@nestjs/common";

import { buildPayoutBatch } from "../domain/payout-batch";
import type { PayoutBatch } from "../domain/payout-batch";
import { PAYOUT_REPOSITORY } from "../domain/payout.repository.port";
import type { PayoutRepositoryPort } from "../domain/payout.repository.port";

/** ADM-23 : lot « à payer » = reversements approuvés (double validation faite), pas encore exécutés. Lecture seule. */
@Injectable()
export class ExportPayoutBatchUseCase {
  constructor(
    @Inject(PAYOUT_REPOSITORY) private readonly payoutRepository: PayoutRepositoryPort,
    private readonly tenantsFacade: TenantsFacade,
  ) {}

  async execute(now: Date = new Date()): Promise<PayoutBatch> {
    const payouts = await this.payoutRepository.listByStatus("APPROVED");
    const names = new Map<string, string>();
    for (const tenantId of new Set(payouts.map((payout) => payout.tenantId))) {
      const tenant = await this.tenantsFacade.findById(tenantId);
      if (tenant) names.set(tenantId, tenant.name);
    }
    return buildPayoutBatch(payouts, names, now);
  }
}
