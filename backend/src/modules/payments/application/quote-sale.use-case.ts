import { Inject, Injectable } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import { SALE_QUOTE_DATA } from "../domain/sale-quote.ports";
import type { SaleQuoteDataPort } from "../domain/sale-quote.ports";
import { computeVat, resolveVatRateBp } from "../domain/tax";
import type { VatMode } from "../domain/tax";

import { GetComplianceSettingsUseCase } from "./compliance-settings.use-cases";

/**
 * Détail d'un prix de vente. `totalAmount` est le montant RÉELLEMENT encaissé : en régime TTC c'est le prix
 * lui-même, en régime HT c'est prix + TVA. Invariant : netAmount + vatAmount = totalAmount.
 */
export interface SaleQuote {
  netAmount: number;
  vatAmount: number;
  totalAmount: number;
  vatRateBp: number;
  vatMode: VatMode;
  /** Faux : aucune TVA n'est revendiquée (défaut). Le détail HT/TVA/TTC n'a alors pas lieu d'être affiché. */
  vatEnabled: boolean;
  vatLegalNote: string | null;
}

export interface EnrollmentSaleQuote extends SaleQuote {
  currency: string;
}

/**
 * Chiffre une vente avec les paramètres de TVA en vigueur et le pays de l'entreprise vendeuse. Sert à la fois au calcul
 * du montant transmis au fournisseur de paiement et à l'affichage du détail au checkout : un seul calcul, donc aucun
 * écart entre ce qui est affiché, ce qui est encaissé et ce que la facture reprend.
 */
@Injectable()
export class QuoteSaleUseCase {
  constructor(
    @Inject(SALE_QUOTE_DATA) private readonly data: SaleQuoteDataPort,
    private readonly getSettings: GetComplianceSettingsUseCase,
  ) {}

  async execute(tenantId: string, price: number, now: Date = new Date()): Promise<SaleQuote> {
    const [country, { tax }] = await Promise.all([
      this.data.tenantCountry(tenantId),
      this.getSettings.execute(now),
    ]);
    const rateBp = resolveVatRateBp(tax, country);
    const breakdown = computeVat(price, rateBp, tax.mode);
    return {
      netAmount: breakdown.net,
      vatAmount: breakdown.vat,
      totalAmount: breakdown.gross,
      vatRateBp: breakdown.rateBp,
      vatMode: breakdown.mode,
      vatEnabled: tax.enabled && breakdown.rateBp > 0,
      vatLegalNote: tax.legalNote.trim() || null,
    };
  }
}

/** Devis d'une inscription en attente de paiement, pour l'apprenant connecté (jamais celui d'un autre). */
@Injectable()
export class GetEnrollmentSaleQuoteUseCase {
  constructor(
    @Inject(SALE_QUOTE_DATA) private readonly data: SaleQuoteDataPort,
    private readonly quoteSale: QuoteSaleUseCase,
  ) {}

  async execute(input: {
    enrollmentId: string;
    userId: string;
    tenantId: string;
  }): Promise<EnrollmentSaleQuote> {
    const pricing = await this.data.enrollmentPricing(
      input.enrollmentId,
      input.userId,
      input.tenantId,
    );
    if (!pricing) throw new NotFoundDomainError(`Inscription introuvable: ${input.enrollmentId}`);
    const quote = await this.quoteSale.execute(input.tenantId, pricing.amount);
    return { ...quote, currency: pricing.currency };
  }
}
