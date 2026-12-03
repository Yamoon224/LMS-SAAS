import { NotFoundDomainError } from "@shared/errors";

import { DEFAULT_COMPLIANCE_SETTINGS } from "../domain/compliance-settings";
import type { ComplianceSettings } from "../domain/compliance-settings";
import type { SaleQuoteDataPort } from "../domain/sale-quote.ports";
import { breakdownFromCharged } from "../domain/tax";

import type { GetComplianceSettingsUseCase } from "./compliance-settings.use-cases";
import { GetEnrollmentSaleQuoteUseCase, QuoteSaleUseCase } from "./quote-sale.use-case";

function settingsWith(tax: Partial<ComplianceSettings["tax"]>): ComplianceSettings {
  return { ...DEFAULT_COMPLIANCE_SETTINGS, tax: { ...DEFAULT_COMPLIANCE_SETTINGS.tax, ...tax } };
}

function setup(settings: ComplianceSettings = DEFAULT_COMPLIANCE_SETTINGS) {
  const data: SaleQuoteDataPort = {
    tenantCountry: jest.fn().mockResolvedValue("CI"),
    enrollmentPricing: jest
      .fn()
      .mockResolvedValue({ amount: 10_000, currency: "XOF", status: "PENDING_PAYMENT" }),
  };
  const getSettings = {
    execute: jest.fn().mockResolvedValue(settings),
  } as unknown as GetComplianceSettingsUseCase;
  const quote = new QuoteSaleUseCase(data, getSettings);
  return { quote, data, enrollmentQuote: new GetEnrollmentSaleQuoteUseCase(data, quote) };
}

describe("QuoteSaleUseCase", () => {
  it("TVA désactivée par défaut : le montant encaissé est le prix, sans détail de TVA", async () => {
    const { quote } = setup();
    await expect(quote.execute("t1", 10_000)).resolves.toMatchObject({
      netAmount: 10_000,
      vatAmount: 0,
      totalAmount: 10_000,
      vatEnabled: false,
    });
  });

  it("régime TTC : le prix est déjà TTC, la TVA est extraite et rien n'est ajouté", async () => {
    const { quote } = setup(
      settingsWith({ enabled: true, defaultRateBp: 1_800, mode: "INCLUSIVE" }),
    );
    await expect(quote.execute("t1", 11_800)).resolves.toMatchObject({
      netAmount: 10_000,
      vatAmount: 1_800,
      totalAmount: 11_800,
      vatEnabled: true,
    });
  });

  it("régime HT : le montant à encaisser est prix + TVA", async () => {
    const { quote } = setup(
      settingsWith({ enabled: true, defaultRateBp: 1_800, mode: "EXCLUSIVE" }),
    );
    await expect(quote.execute("t1", 10_000)).resolves.toMatchObject({
      netAmount: 10_000,
      vatAmount: 1_800,
      totalAmount: 11_800,
      vatMode: "EXCLUSIVE",
    });
  });

  it("applique le taux du pays de l'entreprise vendeuse et reprend la mention légale", async () => {
    const { quote, data } = setup(
      settingsWith({
        enabled: true,
        defaultRateBp: 1_000,
        countryRatesBp: { CI: 1_800 },
        mode: "EXCLUSIVE",
        legalNote: "N° TVA 99",
      }),
    );
    const result = await quote.execute("t1", 10_000);
    expect(data.tenantCountry).toHaveBeenCalledWith("t1");
    expect(result).toMatchObject({
      vatRateBp: 1_800,
      totalAmount: 11_800,
      vatLegalNote: "N° TVA 99",
    });
  });

  it("cohérence devis, encaissement et facture : la facture retrouve exactement le prix affiché", async () => {
    const { quote } = setup(
      settingsWith({ enabled: true, defaultRateBp: 1_800, mode: "EXCLUSIVE" }),
    );
    for (const price of [1, 99, 1_000, 25_500, 99_999, 123_457]) {
      const result = await quote.execute("t1", price);
      const invoiced = breakdownFromCharged(result.totalAmount, result.vatRateBp, "EXCLUSIVE");
      expect(invoiced).toMatchObject({
        net: price,
        vat: result.vatAmount,
        gross: result.totalAmount,
      });
    }
  });
});

describe("GetEnrollmentSaleQuoteUseCase", () => {
  it("chiffre l'inscription de l'apprenant avec sa devise", async () => {
    const { enrollmentQuote } = setup(
      settingsWith({ enabled: true, defaultRateBp: 1_800, mode: "EXCLUSIVE" }),
    );
    await expect(
      enrollmentQuote.execute({ enrollmentId: "e1", userId: "u1", tenantId: "t1" }),
    ).resolves.toMatchObject({
      currency: "XOF",
      totalAmount: 11_800,
    });
  });

  it("refuse l'inscription d'un autre apprenant ou d'une autre entreprise", async () => {
    const { enrollmentQuote, data } = setup();
    (data.enrollmentPricing as jest.Mock).mockResolvedValue(null);
    await expect(
      enrollmentQuote.execute({ enrollmentId: "e1", userId: "intrus", tenantId: "t1" }),
    ).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});
