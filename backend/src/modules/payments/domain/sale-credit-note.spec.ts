import {
  buildSaleCreditNoteNumber,
  computeCreditNote,
  NO_CREDIT,
  sumCredited,
} from "./sale-credit-note";

const invoice = { netAmount: 10_000, vatAmount: 1_800, totalAmount: 11_800, vatRateBp: 1_800 };

describe("buildSaleCreditNoteNumber", () => {
  it("préfixe AV, année et séquence sur 6 chiffres", () => {
    expect(buildSaleCreditNoteNumber(2026, 7)).toBe("AV-2026-000007");
  });
});

describe("computeCreditNote", () => {
  it("remboursement total : reprend exactement le HT et la TVA de la facture", () => {
    expect(computeCreditNote(invoice, NO_CREDIT, 11_800)).toEqual({
      ok: true,
      net: 10_000,
      vat: 1_800,
      total: 11_800,
    });
  });

  it("remboursement partiel : extrait la TVA du TTC remboursé", () => {
    const result = computeCreditNote(invoice, NO_CREDIT, 5_900);
    expect(result).toEqual({ ok: true, net: 5_000, vat: 900, total: 5_900 });
  });

  it("le dernier avoir solde la facture sans écart d'arrondi cumulé", () => {
    const first = computeCreditNote(invoice, NO_CREDIT, 3_333);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const credited = sumCredited([
      { netAmount: first.net, vatAmount: first.vat, totalAmount: first.total },
    ]);
    const last = computeCreditNote(invoice, credited, 11_800 - 3_333);
    expect(last.ok).toBe(true);
    if (!last.ok) return;
    expect(first.net + last.net).toBe(invoice.netAmount);
    expect(first.vat + last.vat).toBe(invoice.vatAmount);
    expect(first.total + last.total).toBe(invoice.totalAmount);
  });

  it("refuse de dépasser la facture (plafond cumulé)", () => {
    const credited = sumCredited([{ netAmount: 5_000, vatAmount: 900, totalAmount: 5_900 }]);
    expect(computeCreditNote(invoice, credited, 6_000)).toEqual({
      ok: false,
      reason: "EXCEEDS_INVOICE",
    });
  });

  it.each([0, -5, 12.5, Number.NaN])("refuse le montant invalide %s", (amount) => {
    expect(computeCreditNote(invoice, NO_CREDIT, amount)).toEqual({
      ok: false,
      reason: "INVALID_AMOUNT",
    });
  });

  it("sans TVA : tout le crédit est du HT", () => {
    const flat = { netAmount: 5_000, vatAmount: 0, totalAmount: 5_000, vatRateBp: 0 };
    expect(computeCreditNote(flat, NO_CREDIT, 2_000)).toEqual({
      ok: true,
      net: 2_000,
      vat: 0,
      total: 2_000,
    });
  });
});

describe("sumCredited", () => {
  it("additionne les avoirs", () => {
    expect(
      sumCredited([
        { netAmount: 1, vatAmount: 2, totalAmount: 3 },
        { netAmount: 10, vatAmount: 20, totalAmount: 30 },
      ]),
    ).toEqual({ net: 11, vat: 22, total: 33 });
  });
});
