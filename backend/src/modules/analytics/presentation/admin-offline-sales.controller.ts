import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RequirePermissions } from "@shared/decorators";

import { GetOfflineSalesUseCase } from "../application/get-offline-sales.use-case";

import { OfflineSalesQueryDto } from "./dto/offline-sales-query.dto";

const DAY_MS = 24 * 60 * 60 * 1000;

/** ADM-25 : registre des ventes hors plateforme. */
@ApiTags("Admin / Finances")
@Controller("admin/offline-sales")
export class AdminOfflineSalesController {
  constructor(private readonly getOfflineSalesUseCase: GetOfflineSalesUseCase) {}

  @Get()
  @RequirePermissions("wallet.view-all")
  @ApiOperation({ summary: "Registre des ventes hors plateforme, toutes entreprises (ADM-25)" })
  async register(@Query() query: OfflineSalesQueryDto) {
    const to = query.to ? new Date(query.to) : new Date();
    const from = query.from ? new Date(query.from) : new Date(to.getTime() - 30 * DAY_MS);
    return this.getOfflineSalesUseCase.execute({
      from,
      to,
      tenantId: query.tenantId,
      status: query.status,
    });
  }
}
