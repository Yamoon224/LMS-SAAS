import {
  breakdownFromCharged,
  computeVat,
  DEFAULT_TAX_SETTINGS,
  describeVat,
  formatVatRate,
  resolveVatRateBp,
} from "./tax";
import type { TaxSettings } from "./tax";

const taxed: TaxSettings = {
  enabled: true,
  defaultRateBp: 1800,
  countryRatesBp: { SN: 1800, BJ: 1800, GH: 1500 },
  mode: "INCLUSIVE",
  legalNote: "",
};

describe("computeVat", () => {
  it("extrait la TVA d'un montant TTC en XOF entier (18 %)", () => {
    // 11 800 TTC = 10 000 HT + 1 800 de TVA
    expect(computeVat(11_800, 1800, "INCLUSIVE")).toEqual({
      net: 10_000,
      vat: 1_800,
      gross: 11_800,
      rateBp: 1800,
      mode: "INCLUSIVE",
    });
  });

  it("ajoute la TVA à un montant HT", () => {
    expect(computeVat(10_000, 1800, "EXCLUSIVE")).toEqual({
      net: 10_000,
      vat: 1_800,
      gross: 11_800,
      rateBp: 1800,
      mode: "EXCLUSIVE",
    });
  });

  it("arrondit à l'unité la plus proche, demi vers le haut, sans jamais casser net + TVA = TTC", () => {
    for (const amount of [1, 7, 99, 100, 1_001, 12_345, 49_999, 100_000]) {
      for (const mode of ["INCLUSIVE", "EXCLUSIVE"] as const) {
        const result = computeVat(amount, 1800, mode);
        expect(Number.isInteger(result.vat)).toBe(true);
        expect(result.net + result.vat).toBe(result.gross);
      }
    }
    // 1 000 x 18/118 = 152,54 : arrondi à 153
    expect(computeVat(1_000, 1800, "INCLUSIVE").vat).toBe(153);
    // 5 x 18/118 = 0,76 : arrondi à 1 (demi ou plus vers le haut)
    expect(computeVat(5, 1800, "INCLUSIVE").vat).toBe(1);
    // 2 x 1800/10000 = 0,36 : arrondi à 0
    expect(computeVat(2, 1800, "EXCLUSIVE").vat).toBe(0);
  });

  it("ne change rien à un taux nul", () => {
    expect(computeVat(5_000, 0, "INCLUSIVE")).toMatchObject({ net: 5_000, vat: 0, gross: 5_000 });
    expect(computeVat(5_000, 0, "EXCLUSIVE")).toMatchObject({ net: 5_000, vat: 0, gross: 5_000 });
  });

  it("gère un montant nul (formation gratuite)", () => {
    expect(computeVat(0, 1800, "INCLUSIVE")).toMatchObject({ net: 0, vat: 0, gross: 0 });
  });

  it("refuse un montant non entier, négatif, ou un taux hors bornes", () => {
    expect(() => computeVat(10.5, 1800, "INCLUSIVE")).toThrow(RangeError);
    expect(() => computeVat(-1, 1800, "INCLUSIVE")).toThrow(RangeError);
    expect(() => computeVat(100, -1, "INCLUSIVE")).toThrow(RangeError);
    expect(() => computeVat(100, 10_001, "INCLUSIVE")).toThrow(RangeError);
    expect(() => computeVat(100, 18.5, "INCLUSIVE")).toThrow(RangeError);
  });
});

describe("resolveVatRateBp", () => {
  it("n'applique aucune TVA par défaut (défaut sûr)", () => {
    expect(resolveVatRateBp(DEFAULT_TAX_SETTINGS, "CI")).toBe(0);
  });

  it("préfère le taux du pays au taux global, sans tenir compte de la casse", () => {
    expect(resolveVatRateBp(taxed, "gh")).toBe(1500);
    expect(resolveVatRateBp(taxed, " SN ")).toBe(1800);
  });

  it("retombe sur le taux global pour un pays sans taux propre ou inconnu", () => {
    expect(resolveVatRateBp(taxed, "CI")).toBe(1800);
    expect(resolveVatRateBp(taxed, null)).toBe(1800);
    expect(resolveVatRateBp(taxed, undefined)).toBe(1800);
  });

  it("renvoie 0 dès que la TVA est désactivée, même si des taux existent", () => {
    expect(resolveVatRateBp({ ...taxed, enabled: false }, "GH")).toBe(0);
  });
});

describe("formatVatRate et describeVat", () => {
  it("formate les points de base en pourcentage lisible", () => {
    expect(formatVatRate(1800)).toBe("18 %");
    expect(formatVatRate(550)).toBe("5,5 %");
    expect(formatVatRate(0)).toBe("0 %");
  });

  it("décrit la ligne de TVA avec la mention légale éventuelle", () => {
    const breakdown = computeVat(11_800, 1800, "INCLUSIVE");
    expect(describeVat(breakdown, "")).toBe("TVA 18 %");
    expect(describeVat(breakdown, "  N° TVA CI-123  ")).toBe("TVA 18 %. N° TVA CI-123");
    expect(describeVat(computeVat(1_000, 0, "INCLUSIVE"), "Franchise en base")).toBe(
      "TVA non applicable. Franchise en base",
    );
  });
});

describe("breakdownFromCharged", () => {
  it("INCLUSIVE : extrait la TVA du TTC encaissé", () => {
    expect(breakdownFromCharged(11_800, 1_800, "INCLUSIVE")).toMatchObject({
      net: 10_000,
      vat: 1_800,
      gross: 11_800,
    });
  });

  it("EXCLUSIVE : retrouve exactement le HT affiché pour ce qui a été encaissé", () => {
    for (const price of [1, 99, 100, 1_000, 9_999, 10_000, 25_500, 123_457]) {
      const charged = computeVat(price, 1_800, "EXCLUSIVE").gross;
      const back = breakdownFromCharged(charged, 1_800, "EXCLUSIVE");
      expect(back.net).toBe(price);
      expect(back.net + back.vat).toBe(charged);
      expect(back.gross).toBe(charged);
    }
  });

  it("EXCLUSIVE : repli sur l'extraction si aucun HT ne correspond (réglage modifié)", () => {
    const result = breakdownFromCharged(1_000, 1_850, "EXCLUSIVE");
    expect(result.net + result.vat).toBe(1_000);
    expect(result.gross).toBe(1_000);
  });

  it("taux nul : net = brut quel que soit le régime", () => {
    expect(breakdownFromCharged(5_000, 0, "EXCLUSIVE")).toMatchObject({
      net: 5_000,
      vat: 0,
      gross: 5_000,
    });
  });
});
