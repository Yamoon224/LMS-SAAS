import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  StreamableFile,
} from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  CurrentTenant,
  CurrentUser,
  RequirePermissions,
  SkipSubscriptionCheck,
} from "@shared/decorators";
import type { AuthenticatedUser } from "@shared/decorators/current-user.decorator";

import {
  GetComplianceSettingsUseCase,
  UpdateComplianceSettingsUseCase,
} from "../application/compliance-settings.use-cases";
import { SaleCreditNoteQueriesUseCase } from "../application/sale-credit-note-queries.use-cases";
import { SaleInvoiceQueriesUseCase } from "../application/sale-invoice-queries.use-cases";
import type { SaleInvoicePdf } from "../application/sale-invoice-queries.use-cases";
import { EInvoiceAdminUseCase } from "../application/transmit-einvoices.use-case";

import { ListEInvoicesQueryDto, UpdateComplianceSettingsDto } from "./dto/compliance-settings.dto";
import {
  toAdminSaleCreditNoteResponse,
  toAdminSaleInvoiceResponse,
  toSaleCreditNoteResponse,
  toSaleInvoiceResponse,
} from "./sale-invoice-response";

function pdfResponse({ filename, content }: SaleInvoicePdf): StreamableFile {
  return new StreamableFile(content, {
    type: "application/pdf",
    disposition: `attachment; filename="${filename}"`,
  });
}

/** Apprenant : mes factures de vente de formation, avec téléchargement PDF. */
@ApiTags("Plateforme publique / Factures")
@Controller("public/payments/invoices")
export class PublicSaleInvoicesController {
  constructor(
    private readonly queries: SaleInvoiceQueriesUseCase,
    private readonly creditNotes: SaleCreditNoteQueriesUseCase,
  ) {}

  @Get("credit-notes")
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({ summary: "Mes avoirs (remboursements de formations)" })
  async listCreditNotes(@CurrentUser() user: AuthenticatedUser) {
    return (await this.creditNotes.forBuyer(user.userId)).map(toSaleCreditNoteResponse);
  }

  @Get("credit-notes/:noteId/pdf")
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({ summary: "Télécharger mon avoir PDF" })
  async downloadCreditNote(
    @CurrentUser() user: AuthenticatedUser,
    @Param("noteId") noteId: string,
  ) {
    return pdfResponse(await this.creditNotes.pdfForBuyer(user.userId, noteId));
  }

  @Get()
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({ summary: "Mes factures de formation" })
  async list(@CurrentUser() user: AuthenticatedUser) {
    return (await this.queries.forBuyer(user.userId)).map(toSaleInvoiceResponse);
  }

  @Get(":invoiceId/pdf")
  @RequirePermissions("learner.view-own-enrollments")
  @ApiOperation({ summary: "Télécharger ma facture PDF" })
  async download(@CurrentUser() user: AuthenticatedUser, @Param("invoiceId") invoiceId: string) {
    return pdfResponse(await this.queries.pdfForBuyer(user.userId, invoiceId));
  }
}

/** Entreprise : factures émises pour les ventes de ses formations. Accessible sans abonnement valide (archives). */
@ApiTags("Entreprise / Facturation")
@Controller("business/billing/sales-invoices")
@SkipSubscriptionCheck()
export class BusinessSaleInvoicesController {
  constructor(
    private readonly queries: SaleInvoiceQueriesUseCase,
    private readonly creditNotes: SaleCreditNoteQueriesUseCase,
  ) {}

  @Get("credit-notes")
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({
    summary: "Avoirs émis pour les remboursements de ventes de formations (500 derniers)",
  })
  async listCreditNotes(@CurrentTenant() tenantId: string) {
    return (await this.creditNotes.forTenant(tenantId)).map(toSaleCreditNoteResponse);
  }

  @Get("credit-notes/:noteId/pdf")
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({ summary: "Télécharger l'avoir PDF d'un remboursement" })
  async downloadCreditNote(@CurrentTenant() tenantId: string, @Param("noteId") noteId: string) {
    return pdfResponse(await this.creditNotes.pdfForTenant(tenantId, noteId));
  }

  @Get()
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({ summary: "Factures de vente de formations de l'entreprise (500 dernières)" })
  async list(@CurrentTenant() tenantId: string) {
    return (await this.queries.forTenant(tenantId)).map(toSaleInvoiceResponse);
  }

  @Get(":invoiceId/pdf")
  @RequirePermissions("subscriptions.manage")
  @ApiOperation({ summary: "Télécharger la facture PDF d'une vente" })
  async download(@CurrentTenant() tenantId: string, @Param("invoiceId") invoiceId: string) {
    return pdfResponse(await this.queries.pdfForTenant(tenantId, invoiceId));
  }
}

/** Admin : paramètres de conformité (TVA, règles de remboursement) et suivi de la facturation électronique. */
@ApiTags("Admin / Conformité")
@Controller("admin")
export class AdminComplianceController {
  constructor(
    private readonly getSettings: GetComplianceSettingsUseCase,
    private readonly updateSettings: UpdateComplianceSettingsUseCase,
    private readonly einvoices: EInvoiceAdminUseCase,
  ) {}

  @Get("compliance-settings")
  @RequirePermissions("finance-settings.manage")
  @ApiOperation({
    summary: "TVA et règles de contrôle des remboursements en vigueur, avec les défauts",
  })
  async get() {
    return { settings: await this.getSettings.execute(), defaults: this.getSettings.defaults() };
  }

  @Put("compliance-settings")
  @RequirePermissions("finance-settings.manage")
  @ApiOperation({
    summary:
      "Modifier la TVA et les règles de remboursement (versionné, effet pour les futures factures)",
  })
  async update(@Body() dto: UpdateComplianceSettingsDto, @CurrentUser() user: AuthenticatedUser) {
    return {
      settings: await this.updateSettings.execute(
        {
          tax: dto.tax ? { ...dto.tax } : undefined,
          refund: dto.refund ? { ...dto.refund } : undefined,
        },
        user.userId,
      ),
    };
  }

  @Get("einvoices")
  @RequirePermissions("finance-settings.manage")
  @ApiOperation({
    summary:
      "Facturation électronique : état de l'adaptateur, compteurs par statut, factures du statut demandé",
  })
  async overview(@Query() query: ListEInvoicesQueryDto) {
    const status = query.status ?? "REJECTED";
    const [overview, invoices, notes] = await Promise.all([
      this.einvoices.overview(),
      this.einvoices.list(status),
      this.einvoices.listCreditNotes(status),
    ]);
    // Factures et avoirs dans la même liste, distingués par `documentType` (la reprise se fait par identifiant).
    const items = [
      ...invoices.map((invoice) => ({
        ...toAdminSaleInvoiceResponse(invoice),
        documentType: "INVOICE" as const,
      })),
      ...notes.map((note) => ({
        ...toAdminSaleCreditNoteResponse(note),
        documentType: "CREDIT_NOTE" as const,
      })),
    ];
    return { ...overview, items };
  }

  @Post("einvoices/:invoiceId/retransmit")
  @HttpCode(204)
  @RequirePermissions("finance-settings.manage")
  @ApiOperation({ summary: "Remettre en file une facture rejetée ou abandonnée" })
  async retransmit(@Param("invoiceId") invoiceId: string): Promise<void> {
    await this.einvoices.retransmit(invoiceId);
  }
}
