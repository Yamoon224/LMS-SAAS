import { Body, Controller, Get, Inject, Param, Put } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, CurrentUser, RequirePermissions } from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";

import { LearnerBillingProfileUseCases } from "../application/billing-profile.use-cases";
import { ListAvailableMethodsUseCase } from "../application/list-available-methods.use-case";
import { GetEnrollmentSaleQuoteUseCase } from "../application/quote-sale.use-case";
import { PURCHASE_HISTORY_REPOSITORY } from "../domain/purchase-history.repository.port";
import type { PurchaseHistoryRepositoryPort } from "../domain/purchase-history.repository.port";

import { SaveBillingProfileDto } from "./dto/billing-profile.dto";

/** PUB-07: moyens de paiement en ligne actuellement proposés à l'apprenant. */
@ApiTags("Plateforme publique / Paiements")
@Controller("public/payments")
export class PublicPaymentsController {
  constructor(
    private readonly listAvailableMethodsUseCase: ListAvailableMethodsUseCase,
    @Inject(PURCHASE_HISTORY_REPOSITORY)
    private readonly purchaseHistoryRepository: PurchaseHistoryRepositoryPort,
    private readonly enrollmentQuote: GetEnrollmentSaleQuoteUseCase,
    private readonly billingProfile: LearnerBillingProfileUseCases,
  ) {}

  @Get("history")
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({
    summary: "Mon historique d'achats : paiements en ligne et hors plateforme (PUB-18)",
  })
  async history(@CurrentUser() user: AuthenticatedUser) {
    return this.purchaseHistoryRepository.listForLearner(user.userId);
  }

  @Get("methods")
  @RequirePermissions("learner.enroll")
  @ApiOperation({ summary: "Moyens de paiement disponibles (fournisseurs actifs)" })
  async methods() {
    return { methods: await this.listAvailableMethodsUseCase.execute() };
  }

  @Get("enrollments/:enrollmentId/quote")
  @RequirePermissions("learner.enroll")
  @ApiOperation({
    summary:
      "Détail du prix d'une inscription : HT, TVA et TTC réellement encaissé (même calcul que le paiement)",
  })
  async quote(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Param("enrollmentId") enrollmentId: string,
  ) {
    return this.enrollmentQuote.execute({ enrollmentId, userId: user.userId, tenantId });
  }

  @Get("billing-profile")
  @RequirePermissions("learner.enroll")
  @ApiOperation({
    summary: "Mes informations de facturation facultatives (raison sociale, NIF, adresse)",
  })
  async getBillingProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.billingProfile.get(user.userId);
  }

  @Put("billing-profile")
  @RequirePermissions("learner.enroll")
  @ApiOperation({
    summary: "Enregistrer mes informations de facturation, reprises sur mes factures",
  })
  async saveBillingProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SaveBillingProfileDto,
  ) {
    return this.billingProfile.save(user.userId, dto);
  }
}
