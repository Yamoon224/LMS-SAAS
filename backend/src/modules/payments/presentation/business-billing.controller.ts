import { Controller, Delete, Get, HttpCode, Param, StreamableFile } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentTenant, RequirePermissions, SkipSubscriptionCheck } from "@shared/decorators";

import { GenerateInvoicePdfUseCase } from "../application/generate-invoice-pdf.use-case";
import { ListInvoicesUseCase } from "../application/list-invoices.use-case";
import { ForgetSavedCardUseCase, GetSavedCardUseCase } from "../application/saved-card.use-cases";

/**
 * ENT-05 : historique des paiements et factures PDF. Accessible sans abonnement valide
 * (@SkipSubscriptionCheck) : une entreprise suspendue doit pouvoir retrouver ses factures.
 */
@ApiTags("Entreprise / Facturation")
@Controller("business/billing")
@SkipSubscriptionCheck()
export class BusinessBillingController {
  constructor(
    private readonly listInvoicesUseCase: ListInvoicesUseCase,
    private readonly generateInvoicePdfUseCase: GenerateInvoicePdfUseCase,
    private readonly getSavedCardUseCase: GetSavedCardUseCase,
    private readonly forgetSavedCardUseCase: ForgetSavedCardUseCase,
  ) {}

  @Get("invoices")
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({ summary: "Historique des paiements et factures (ENT-05)" })
  async list(@CurrentTenant() tenantId: string) {
    return this.listInvoicesUseCase.execute(tenantId);
  }

  @Get("payment-method")
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({ summary: "Carte mémorisée pour le renouvellement automatique (ENT-03) ; null si aucune" })
  async savedCard(@CurrentTenant() tenantId: string) {
    return { card: await this.getSavedCardUseCase.execute(tenantId) };
  }

  @Delete("payment-method")
  @HttpCode(204)
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({ summary: "Oublier la carte mémorisée (le renouvellement passera par un lien de paiement)" })
  async forgetCard(@CurrentTenant() tenantId: string): Promise<void> {
    await this.forgetSavedCardUseCase.execute(tenantId);
  }

  @Get("invoices/:paymentId/pdf")
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({ summary: "Télécharger la facture PDF d'un paiement (ENT-05)" })
  async download(@CurrentTenant() tenantId: string, @Param("paymentId") paymentId: string) {
    const { filename, content } = await this.generateInvoicePdfUseCase.execute(tenantId, paymentId);
    return new StreamableFile(content, {
      type: "application/pdf",
      disposition: `attachment; filename="${filename}"`,
    });
  }
}
