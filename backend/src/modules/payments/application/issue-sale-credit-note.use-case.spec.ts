import type { EInvoicePort } from "../domain/einvoice";
import { Payment } from "../domain/payment.entity";
import { sumCredited } from "../domain/sale-credit-note";
import type { CreditedTotals, NewSaleCreditNote, SaleCreditNote } from "../domain/sale-credit-note";
import type { SaleCreditNoteRepositoryPort } from "../domain/sale-credit-note.ports";
import type { SaleInvoice } from "../domain/sale-invoice";
import type { SaleInvoiceRepositoryPort } from "../domain/sale-invoice.ports";
import { RefundProcessedEvent } from "../payments.events";

import {
  IssueSaleCreditNoteOnRefundListener,
  IssueSaleCreditNoteUseCase,
} from "./issue-sale-credit-note.use-case";

const now = new Date("2026-04-02T09:00:00.000Z");

const invoice = {
  id: "i1",
  tenantId: "t1",
  paymentId: "p1",
  buyerUserId: "u1",
  number: "FV-2026-000012",
  currency: "XOF",
  netAmount: 10_000,
  vatAmount: 1_800,
  vatRateBp: 1_800,
  totalAmount: 11_800,
} as unknown as SaleInvoice;

/** Dépôt en mémoire qui reproduit le contrat transactionnel : `build` voit les avoirs déjà émis. */
function setup(options: { invoice?: SaleInvoice | null; einvoiceEnabled?: boolean } = {}) {
  const stored: SaleCreditNote[] = [];
  const creditNotes: SaleCreditNoteRepositoryPort = {
    issue: jest.fn(
      async (_invoice, build: (credited: CreditedTotals) => NewSaleCreditNote | null) => {
        const input = build(sumCredited(stored));
        if (!input) return null;
        const note = {
          ...input,
          id: `n${stored.length + 1}`,
          year: 2026,
          sequence: stored.length + 1,
          number: `AV-2026-00000${stored.length + 1}`,
          einvoiceReference: null,
          einvoiceError: null,
          einvoiceAttempts: 0,
          einvoiceNextAttemptAt: null,
        } as SaleCreditNote;
        stored.push(note);
        return note;
      },
    ),
  } as unknown as SaleCreditNoteRepositoryPort;
  const invoices = {
    findByPaymentId: jest
      .fn()
      .mockResolvedValue(options.invoice === undefined ? invoice : options.invoice),
  } as unknown as SaleInvoiceRepositoryPort;
  const einvoice: EInvoicePort = {
    isEnabled: () => options.einvoiceEnabled ?? false,
    submit: jest.fn(),
  };
  return {
    useCase: new IssueSaleCreditNoteUseCase(invoices, creditNotes, einvoice),
    stored,
    creditNotes,
  };
}

describe("IssueSaleCreditNoteUseCase", () => {
  it("émet un avoir total rattaché à la facture d'origine", async () => {
    const { useCase, stored } = setup();
    const note = await useCase.execute("p1", 11_800, "Demande de l'apprenant", now);
    expect(note).toMatchObject({
      number: "AV-2026-000001",
      invoiceId: "i1",
      invoiceNumber: "FV-2026-000012",
      buyerUserId: "u1",
      netAmount: 10_000,
      vatAmount: 1_800,
      totalAmount: 11_800,
      reason: "Demande de l'apprenant",
      einvoiceStatus: "NOT_TRANSMITTED",
    });
    expect(stored).toHaveLength(1);
  });

  it("émet un avoir partiel puis solde la facture au centime près", async () => {
    const { useCase } = setup();
    const first = await useCase.execute("p1", 3_333, null, now);
    const second = await useCase.execute("p1", 11_800 - 3_333, null, now);
    expect((first?.netAmount ?? 0) + (second?.netAmount ?? 0)).toBe(10_000);
    expect((first?.vatAmount ?? 0) + (second?.vatAmount ?? 0)).toBe(1_800);
    expect((first?.totalAmount ?? 0) + (second?.totalAmount ?? 0)).toBe(11_800);
  });

  it("refuse un avoir qui ferait dépasser le total de la facture", async () => {
    const { useCase, stored } = setup();
    await useCase.execute("p1", 11_000, null, now);
    await expect(useCase.execute("p1", 1_000, null, now)).resolves.toBeNull();
    expect(stored).toHaveLength(1);
  });

  it("n'émet rien pour un paiement sans facture de vente (abonnement, crédits IA)", async () => {
    const { useCase, creditNotes } = setup({ invoice: null });
    await expect(useCase.execute("p9", 1_000, null, now)).resolves.toBeNull();
    expect(creditNotes.issue).not.toHaveBeenCalled();
  });

  it("l'avoir est PENDING quand la transmission électronique est active", async () => {
    const { useCase } = setup({ einvoiceEnabled: true });
    const note = await useCase.execute("p1", 5_900, null, now);
    expect(note?.einvoiceStatus).toBe("PENDING");
  });
});

describe("IssueSaleCreditNoteOnRefundListener", () => {
  const payment = Payment.fromPersistence({
    id: "p1",
    tenantId: "t1",
    providerId: "pr1",
    type: "COURSE_ENROLLMENT",
    method: "CARD",
    amount: 11_800,
    currency: "XOF",
    providerFee: 0,
    commissionAmount: 0,
    providerReference: "ref",
    status: "REFUNDED",
    subscriptionId: null,
    enrollmentId: "e1",
    creditPackId: null,
  });

  it("émet l'avoir du montant remboursé", async () => {
    const issue = {
      execute: jest.fn().mockResolvedValue({ number: "AV-2026-000001" }),
    } as unknown as IssueSaleCreditNoteUseCase;
    await new IssueSaleCreditNoteOnRefundListener(issue).handle(
      new RefundProcessedEvent(payment, 5_900),
    );
    expect(issue.execute).toHaveBeenCalledWith("p1", 5_900);
  });

  it("n'échoue jamais : une erreur d'émission ne remonte pas au remboursement déjà versé", async () => {
    const issue = {
      execute: jest.fn().mockRejectedValue(new Error("base indisponible")),
    } as unknown as IssueSaleCreditNoteUseCase;
    await expect(
      new IssueSaleCreditNoteOnRefundListener(issue).handle(
        new RefundProcessedEvent(payment, 5_900),
      ),
    ).resolves.toBeUndefined();
  });
});
