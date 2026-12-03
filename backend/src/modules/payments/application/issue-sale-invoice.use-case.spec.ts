import type { ComplianceSettings } from "../domain/compliance-settings";
import { DEFAULT_COMPLIANCE_SETTINGS } from "../domain/compliance-settings";
import type { EInvoicePort } from "../domain/einvoice";
import { Payment } from "../domain/payment.entity";
import type { NewSaleInvoice, SaleInvoice } from "../domain/sale-invoice";
import type {
  SaleInvoiceContext,
  SaleInvoiceContextPort,
  SaleInvoiceRepositoryPort,
} from "../domain/sale-invoice.ports";
import { PaymentSucceededEvent } from "../payments.events";

import type { GetComplianceSettingsUseCase } from "./compliance-settings.use-cases";
import {
  IssueSaleInvoiceOnPaymentListener,
  IssueSaleInvoiceUseCase,
} from "./issue-sale-invoice.use-case";

const context: SaleInvoiceContext = {
  tenantId: "t1",
  paymentId: "p1",
  enrollmentId: "e1",
  buyerUserId: "u1",
  amount: 11_800,
  currency: "XOF",
  paidAt: new Date("2026-03-01T10:00:00.000Z"),
  courseTitle: "Leadership",
  tenantCountry: "CI",
  sellerName: "Académie Test SARL",
  sellerTaxId: "NIF-1",
  sellerRccm: "RCCM-1",
  sellerAddress: "Abidjan",
  buyerName: "Awa Kone",
  buyerEmail: "awa@example.com",
  buyerTaxId: null,
  buyerAddress: null,
};

function setup(
  options: {
    settings?: ComplianceSettings;
    einvoiceEnabled?: boolean;
    ctx?: SaleInvoiceContext | null;
  } = {},
) {
  const issued: NewSaleInvoice[] = [];
  const repository: SaleInvoiceRepositoryPort = {
    issue: jest.fn(async (input: NewSaleInvoice) => {
      issued.push(input);
      return {
        invoice: {
          ...input,
          id: "i1",
          number: "FV-2026-000001",
          year: 2026,
          sequence: 1,
        } as SaleInvoice,
        created: true,
      };
    }),
  } as unknown as SaleInvoiceRepositoryPort;
  const contextPort: SaleInvoiceContextPort = {
    load: jest.fn().mockResolvedValue(options.ctx === undefined ? context : options.ctx),
  };
  const einvoice: EInvoicePort = {
    isEnabled: () => options.einvoiceEnabled ?? false,
    submit: jest.fn(),
  };
  const settings = {
    execute: jest.fn().mockResolvedValue(options.settings ?? DEFAULT_COMPLIANCE_SETTINGS),
  } as unknown as GetComplianceSettingsUseCase;
  const useCase = new IssueSaleInvoiceUseCase(repository, contextPort, einvoice, settings);
  return { useCase, repository, issued, einvoice };
}

describe("IssueSaleInvoiceUseCase", () => {
  it("n'applique aucune TVA par défaut et fige les identités du vendeur et de l'acheteur", async () => {
    const { useCase, issued } = setup();
    await useCase.execute("p1");
    expect(issued[0]).toMatchObject({
      tenantId: "t1",
      paymentId: "p1",
      netAmount: 11_800,
      vatAmount: 0,
      totalAmount: 11_800,
      vatRateBp: 0,
      sellerName: "Académie Test SARL",
      sellerTaxId: "NIF-1",
      sellerRccm: "RCCM-1",
      buyerName: "Awa Kone",
      buyerUserId: "u1",
      description: "Formation : Leadership",
    });
  });

  it("extrait la TVA du TTC encaissé selon le taux du pays et fige la mention légale", async () => {
    const settings: ComplianceSettings = {
      ...DEFAULT_COMPLIANCE_SETTINGS,
      tax: {
        enabled: true,
        defaultRateBp: 1000,
        countryRatesBp: { CI: 1800 },
        mode: "INCLUSIVE",
        legalNote: "N° TVA 99",
      },
    };
    const { useCase, issued } = setup({ settings });
    await useCase.execute("p1");
    expect(issued[0]).toMatchObject({
      netAmount: 10_000,
      vatAmount: 1_800,
      totalAmount: 11_800,
      vatRateBp: 1800,
      vatLegalNote: "N° TVA 99",
    });
  });

  it("régime HT : le montant encaissé (prix + TVA) est décomposé en retrouvant exactement le prix affiché", async () => {
    const settings: ComplianceSettings = {
      ...DEFAULT_COMPLIANCE_SETTINGS,
      tax: {
        ...DEFAULT_COMPLIANCE_SETTINGS.tax,
        enabled: true,
        defaultRateBp: 1800,
        mode: "EXCLUSIVE",
      },
    };
    // Prix affiché 10 000 HT : le paiement encaissé vaut 11 800 (voir QuoteSaleUseCase).
    const { useCase, issued } = setup({ settings });
    await useCase.execute("p1");
    expect(issued[0]).toMatchObject({ netAmount: 10_000, vatAmount: 1_800, totalAmount: 11_800 });
  });

  it("reprend le NIF, la raison sociale et l'adresse de facturation de l'acheteur", async () => {
    const { useCase, issued } = setup({
      ctx: {
        ...context,
        buyerName: "Acme SARL",
        buyerTaxId: "CI-123",
        buyerAddress: "Plateau, Abidjan",
      },
    });
    await useCase.execute("p1");
    expect(issued[0]).toMatchObject({
      buyerName: "Acme SARL",
      buyerTaxId: "CI-123",
      buyerAddress: "Plateau, Abidjan",
    });
  });

  it("marque la facture NOT_TRANSMITTED quand la transmission est désactivée, PENDING quand elle est active", async () => {
    const disabled = setup({ einvoiceEnabled: false });
    await disabled.useCase.execute("p1");
    expect(disabled.issued[0]?.einvoiceStatus).toBe("NOT_TRANSMITTED");

    const enabled = setup({ einvoiceEnabled: true });
    await enabled.useCase.execute("p1");
    expect(enabled.issued[0]?.einvoiceStatus).toBe("PENDING");
  });

  it("ne facture pas un paiement introuvable ou qui n'est pas une vente confirmée", async () => {
    const { useCase, repository } = setup({ ctx: null });
    await expect(useCase.execute("p1")).resolves.toBeNull();
    expect(repository.issue).not.toHaveBeenCalled();
  });
});

describe("IssueSaleInvoiceOnPaymentListener", () => {
  const payment = (type: "COURSE_ENROLLMENT" | "SUBSCRIPTION", enrollmentId: string | null) =>
    Payment.fromPersistence({
      id: "p1",
      tenantId: "t1",
      providerId: "pr1",
      type,
      method: "CARD",
      amount: 1000,
      currency: "XOF",
      providerFee: 0,
      commissionAmount: 0,
      providerReference: "ref",
      status: "SUCCEEDED",
      subscriptionId: null,
      enrollmentId,
      creditPackId: null,
    });

  it("émet la facture d'un paiement de formation", async () => {
    const issue = {
      execute: jest.fn().mockResolvedValue(null),
    } as unknown as IssueSaleInvoiceUseCase;
    await new IssueSaleInvoiceOnPaymentListener(issue).handle(
      new PaymentSucceededEvent(payment("COURSE_ENROLLMENT", "e1")),
    );
    expect(issue.execute).toHaveBeenCalledWith("p1");
  });

  it("ignore les abonnements et les paiements sans inscription", async () => {
    const issue = { execute: jest.fn() } as unknown as IssueSaleInvoiceUseCase;
    const listener = new IssueSaleInvoiceOnPaymentListener(issue);
    await listener.handle(new PaymentSucceededEvent(payment("SUBSCRIPTION", null)));
    await listener.handle(new PaymentSucceededEvent(payment("COURSE_ENROLLMENT", null)));
    expect(issue.execute).not.toHaveBeenCalled();
  });

  it("n'échoue jamais : une erreur d'émission ne remonte pas au paiement confirmé", async () => {
    const issue = {
      execute: jest.fn().mockRejectedValue(new Error("base indisponible")),
    } as unknown as IssueSaleInvoiceUseCase;
    await expect(
      new IssueSaleInvoiceOnPaymentListener(issue).handle(
        new PaymentSucceededEvent(payment("COURSE_ENROLLMENT", "e1")),
      ),
    ).resolves.toBeUndefined();
  });
});
