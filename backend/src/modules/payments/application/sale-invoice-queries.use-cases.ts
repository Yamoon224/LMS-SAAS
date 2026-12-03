import { Inject, Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import type { SaleInvoice } from "../domain/sale-invoice";
import { SALE_INVOICE_PDF_RENDERER, SALE_INVOICE_REPOSITORY } from "../domain/sale-invoice.ports";
import type {
  SaleInvoicePdfRendererPort,
  SaleInvoiceRepositoryPort,
} from "../domain/sale-invoice.ports";

export interface SaleInvoicePdf {
  filename: string;
  content: Buffer;
}

const TENANT_LIST_LIMIT = 500;

/** Lecture des factures de vente : l'apprenant voit les siennes, l'entreprise celles de son périmètre. */
@Injectable()
export class SaleInvoiceQueriesUseCase {
  constructor(
    @Inject(SALE_INVOICE_REPOSITORY) private readonly repository: SaleInvoiceRepositoryPort,
    @Inject(SALE_INVOICE_PDF_RENDERER) private readonly renderer: SaleInvoicePdfRendererPort,
  ) {}

  forBuyer(userId: string): Promise<SaleInvoice[]> {
    return this.repository.listForBuyer(userId);
  }

  forTenant(tenantId: string): Promise<SaleInvoice[]> {
    return this.repository.listForTenant(tenantId, TENANT_LIST_LIMIT);
  }

  /** Même réponse pour « inexistante » et « d'un autre » : on ne révèle jamais l'existence d'une facture tierce. */
  async pdfForBuyer(userId: string, invoiceId: string): Promise<SaleInvoicePdf> {
    const invoice = await this.repository.findByIdForBuyer(userId, invoiceId);
    if (!invoice) throw new NotFoundDomainError(`Facture introuvable: ${invoiceId}`);
    return this.render(invoice);
  }

  async pdfForTenant(tenantId: string, invoiceId: string): Promise<SaleInvoicePdf> {
    const invoice = await this.repository.findByIdForTenant(tenantId, invoiceId);
    if (!invoice) throw new NotFoundDomainError(`Facture introuvable: ${invoiceId}`);
    return this.render(invoice);
  }

  private async render(invoice: SaleInvoice): Promise<SaleInvoicePdf> {
    return { filename: `${invoice.number}.pdf`, content: await this.renderer.render(invoice) };
  }
}
