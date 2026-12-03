import { Inject, Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import type { SaleCreditNote } from "../domain/sale-credit-note";
import {
  SALE_CREDIT_NOTE_PDF_RENDERER,
  SALE_CREDIT_NOTE_REPOSITORY,
} from "../domain/sale-credit-note.ports";
import type {
  SaleCreditNotePdfRendererPort,
  SaleCreditNoteRepositoryPort,
} from "../domain/sale-credit-note.ports";
import { SALE_INVOICE_REPOSITORY } from "../domain/sale-invoice.ports";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";

import type { SaleInvoicePdf } from "./sale-invoice-queries.use-cases";

const TENANT_LIST_LIMIT = 500;

/** Lecture des avoirs : l'apprenant voit les siens, l'entreprise ceux de son périmètre. */
@Injectable()
export class SaleCreditNoteQueriesUseCase {
  constructor(
    @Inject(SALE_CREDIT_NOTE_REPOSITORY) private readonly repository: SaleCreditNoteRepositoryPort,
    @Inject(SALE_INVOICE_REPOSITORY) private readonly invoices: SaleInvoiceRepositoryPort,
    @Inject(SALE_CREDIT_NOTE_PDF_RENDERER) private readonly renderer: SaleCreditNotePdfRendererPort,
  ) {}

  forBuyer(userId: string): Promise<SaleCreditNote[]> {
    return this.repository.listForBuyer(userId);
  }

  forTenant(tenantId: string): Promise<SaleCreditNote[]> {
    return this.repository.listForTenant(tenantId, TENANT_LIST_LIMIT);
  }

  /** Même réponse pour « inexistant » et « d'un autre » : on ne révèle jamais l'existence d'un avoir tiers. */
  async pdfForBuyer(userId: string, noteId: string): Promise<SaleInvoicePdf> {
    const note = await this.repository.findByIdForBuyer(userId, noteId);
    if (!note) throw new NotFoundDomainError(`Avoir introuvable: ${noteId}`);
    return this.render(note);
  }

  async pdfForTenant(tenantId: string, noteId: string): Promise<SaleInvoicePdf> {
    const note = await this.repository.findByIdForTenant(tenantId, noteId);
    if (!note) throw new NotFoundDomainError(`Avoir introuvable: ${noteId}`);
    return this.render(note);
  }

  private async render(note: SaleCreditNote): Promise<SaleInvoicePdf> {
    const invoice = await this.invoices.findByPaymentId(note.paymentId);
    if (!invoice)
      throw new NotFoundDomainError(`Facture d'origine introuvable pour l'avoir ${note.number}`);
    return { filename: `${note.number}.pdf`, content: await this.renderer.render(note, invoice) };
  }
}
