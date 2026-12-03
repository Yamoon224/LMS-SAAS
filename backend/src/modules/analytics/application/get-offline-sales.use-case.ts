import { Inject, Injectable } from "@nestjs/common";

import { OFFLINE_SALES_MAX_ROWS, summarizeOfflineSales } from "../domain/offline-sales";
import type { OfflineSalesFilter, OfflineSalesRegister } from "../domain/offline-sales";
import { OFFLINE_SALES_REPOSITORY } from "../domain/offline-sales.repository.port";
import type { OfflineSalesRepositoryPort } from "../domain/offline-sales.repository.port";

/** ADM-25 : registre des ventes hors plateforme, avec totaux par devise. */
@Injectable()
export class GetOfflineSalesUseCase {
  constructor(
    @Inject(OFFLINE_SALES_REPOSITORY) private readonly repository: OfflineSalesRepositoryPort,
  ) {}

  async execute(filter: OfflineSalesFilter): Promise<OfflineSalesRegister> {
    const rows = await this.repository.list(filter, OFFLINE_SALES_MAX_ROWS);
    return { rows, totals: summarizeOfflineSales(rows) };
  }
}
