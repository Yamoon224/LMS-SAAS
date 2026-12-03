import { backfillSaleInvoices } from "./backfill-sale-invoices";
import type { BackfillDeps } from "./backfill-sale-invoices";

type PaymentRecord = Awaited<ReturnType<BackfillDeps["loadPayments"]>>[number];

function payment(id: string, overrides: Partial<PaymentRecord> = {}): PaymentRecord {
  return {
    id,
    tenantId: "t1",
    type: "COURSE_ENROLLMENT",
    status: "SUCCEEDED",
    amount: 10_000,
    currency: "XOF",
    updatedAt: new Date("2026-02-10T10:00:00.000Z"),
    enrollmentId: `e-${id}`,
    tenant: { name: "Académie Test", country: "CI", legalInfo: { taxId: "NIF-1" } },
    enrollment: {
      userId: `u-${id}`,
      course: { title: "Leadership" },
      user: { firstName: "Awa", lastName: "Kone", email: "awa@example.com" },
    },
    ...overrides,
  } as PaymentRecord;
}

function setup(
  payments: PaymentRecord[],
  options: {
    apply?: boolean;
    invoiced?: string[];
    limit?: number;
    settingsRows?: Awaited<ReturnType<BackfillDeps["settingsRows"]>>;
  } = {},
) {
  const written: Array<Parameters<BackfillDeps["issue"]>[0]> = [];
  const deps: BackfillDeps = {
    listPaymentIds: jest.fn(async () => payments.map((p) => p.id)),
    loadPayments: jest.fn(async (ids: string[]) => payments.filter((p) => ids.includes(p.id))),
    invoicedPaymentIds: jest.fn(async () => new Set(options.invoiced ?? [])),
    billingProfile: jest.fn(async () => null),
    settingsRows: jest.fn(async () => options.settingsRows ?? []),
    issue: jest.fn(async (input) => {
      written.push(input);
      return `FV-2026-00000${written.length}`;
    }),
    apply: options.apply ?? false,
    limit: options.limit,
  };
  return { deps, written };
}

describe("backfillSaleInvoices", () => {
  it("simulation par défaut : compte ce qui serait émis sans rien écrire", async () => {
    const { deps, written } = setup([payment("p1"), payment("p2")]);
    const report = await backfillSaleInvoices(deps);
    expect(report).toMatchObject({ apply: false, examined: 2, issued: 2, failed: [] });
    expect(deps.issue).not.toHaveBeenCalled();
    expect(written).toHaveLength(0);
  });

  it("--apply : émet les factures manquantes, dans l'ordre des paiements", async () => {
    const { deps, written } = setup([payment("p1"), payment("p2")], { apply: true });
    const report = await backfillSaleInvoices(deps);
    expect(report).toMatchObject({ apply: true, issued: 2 });
    expect(written.map((input) => input.paymentId)).toEqual(["p1", "p2"]);
    expect(written[0]).toMatchObject({
      tenantId: "t1",
      issuedAt: new Date("2026-02-10T10:00:00.000Z"),
      einvoiceStatus: "NOT_TRANSMITTED",
      sellerTaxId: "NIF-1",
      buyerName: "Awa Kone",
    });
  });

  it("idempotent : les ventes déjà facturées sont ignorées", async () => {
    const { deps, written } = setup([payment("p1"), payment("p2")], {
      apply: true,
      invoiced: ["p1"],
    });
    const report = await backfillSaleInvoices(deps);
    expect(report).toMatchObject({ alreadyInvoiced: 1, issued: 1 });
    expect(written.map((input) => input.paymentId)).toEqual(["p2"]);
  });

  it("une facture créée entre-temps par l'émission en ligne n'est pas comptée comme émise", async () => {
    const { deps } = setup([payment("p1")], { apply: true });
    (deps.issue as jest.Mock).mockResolvedValue(null);
    const report = await backfillSaleInvoices(deps);
    expect(report).toMatchObject({ alreadyInvoiced: 1, issued: 0 });
  });

  it("ne facture pas les paiements remboursés et les signale", async () => {
    const { deps, written } = setup(
      [
        payment("p1", { status: "REFUNDED" }),
        payment("p2", { status: "PARTIALLY_REFUNDED" }),
        payment("p3"),
      ],
      { apply: true },
    );
    const report = await backfillSaleInvoices(deps);
    expect(report).toMatchObject({ skippedRefunded: 2, issued: 1 });
    expect(written.map((input) => input.paymentId)).toEqual(["p3"]);
  });

  it("applique la TVA en vigueur à la date du paiement, pas celle d'aujourd'hui", async () => {
    const { deps, written } = setup([payment("p1", { amount: 11_800 })], {
      apply: true,
      settingsRows: [
        { key: "TAX_ENABLED", value: "true", effectiveFrom: new Date("2026-03-01T00:00:00.000Z") },
        {
          key: "TAX_DEFAULT_RATE_BP",
          value: "1800",
          effectiveFrom: new Date("2026-03-01T00:00:00.000Z"),
        },
      ],
    });
    await backfillSaleInvoices(deps);
    // Paiement du 10 février : la TVA n'était pas encore activée (effective au 1er mars).
    expect(written[0]).toMatchObject({
      vatAmount: 0,
      netAmount: 11_800,
      totalAmount: 11_800,
      vatRateBp: 0,
    });
  });

  it("applique la TVA quand elle était déjà en vigueur au moment du paiement", async () => {
    const { deps, written } = setup([payment("p1", { amount: 11_800 })], {
      apply: true,
      settingsRows: [
        { key: "TAX_ENABLED", value: "true", effectiveFrom: new Date("2026-01-01T00:00:00.000Z") },
        {
          key: "TAX_DEFAULT_RATE_BP",
          value: "1800",
          effectiveFrom: new Date("2026-01-01T00:00:00.000Z"),
        },
      ],
    });
    await backfillSaleInvoices(deps);
    expect(written[0]).toMatchObject({ netAmount: 10_000, vatAmount: 1_800, totalAmount: 11_800 });
  });

  it("--limit plafonne le nombre de factures traitées", async () => {
    const { deps, written } = setup([payment("p1"), payment("p2"), payment("p3")], {
      apply: true,
      limit: 2,
    });
    const report = await backfillSaleInvoices(deps);
    expect(report.issued).toBe(2);
    expect(written).toHaveLength(2);
  });

  it("une erreur sur une vente n'arrête pas les suivantes et est rapportée", async () => {
    const { deps, written } = setup([payment("p1"), payment("p2")], { apply: true });
    (deps.issue as jest.Mock)
      .mockRejectedValueOnce(new Error("base indisponible"))
      .mockImplementation(async (input) => {
        written.push(input);
        return "FV-2026-000001";
      });
    const report = await backfillSaleInvoices(deps);
    expect(report.failed).toEqual([{ paymentId: "p1", reason: "Error: base indisponible" }]);
    expect(report.issued).toBe(1);
  });

  it("ignore un paiement sans inscription rattachée", async () => {
    const { deps } = setup([payment("p1", { enrollment: null })], { apply: true });
    const report = await backfillSaleInvoices(deps);
    expect(report).toMatchObject({ skippedOther: 1, issued: 0 });
  });
});
