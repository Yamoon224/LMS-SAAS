import { Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RequirePermissions } from "@shared/decorators";

import { RefundAdviceUseCase } from "../application/refund-advice.use-case";
import { ExecuteRefundRequestUseCase } from "../application/refund-requests.use-cases";

import { ListRefundsQueryDto } from "./dto/refund-requests.dto";
import { toRefundResponse } from "./refund-response";

/** Suivi Admin des demandes et exécution des remboursements acceptés (ADM-26). */
@ApiTags("Admin / Finances")
@Controller("admin/refunds")
export class AdminRefundsController {
  constructor(
    private readonly refundAdviceUseCase: RefundAdviceUseCase,
    private readonly executeRefundRequestUseCase: ExecuteRefundRequestUseCase,
  ) {}

  @Get()
  @RequirePermissions("payments.refund")
  @ApiOperation({ summary: "Demandes de remboursement par statut (défaut : acceptées, à exécuter)" })
  async list(@Query() query: ListRefundsQueryDto) {
    const items = await this.refundAdviceUseCase.byStatus(query.status ?? "ACCEPTED");
    return items.map(({ request, advice }) => ({ ...toRefundResponse(request, advice), tenantId: request.tenantId }));
  }

  @Post(":refundId/execute")
  @RequirePermissions("payments.refund")
  @ApiOperation({ summary: "Exécuter le remboursement d'une demande acceptée" })
  async execute(@Param("refundId") refundId: string) {
    await this.executeRefundRequestUseCase.execute(refundId);
    return { id: refundId, status: "REFUNDED" };
  }
}
