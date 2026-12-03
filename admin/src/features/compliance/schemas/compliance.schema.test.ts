import { describe, expect, it } from "vitest";

import {
  bpToPercentText,
  buildCompliancePatch,
  complianceFormSchema,
  formatCountryRatesText,
  parseCountryRatesText,
  percentToBp,
  toFormValues,
} from "./compliance.schema";
import type { ComplianceSettings } from "./compliance.schema";

const settings: ComplianceSettings = {
  tax: {
    enabled: true,
    defaultRateBp: 1800,
    countryRatesBp: { CI: 1800, GH: 1500 },
    mode: "INCLUSIVE",
    legalNote: "N° TVA 1",
  },
  refund: { maxDays: 7, maxProgressPercent: 20, maxPerLearnerYear: 3 },
};

describe("percentToBp / bpToPercentText", () => {
  it("convertit les pourcentages en points de base, virgule ou point", () => {
    expect(percentToBp("18")).toBe(1800);
    expect(percentToBp("5,5")).toBe(550);
    expect(percentToBp("5.25")).toBe(525);
    expect(percentToBp(" 0 ")).toBe(0);
    expect(percentToBp("100")).toBe(10000);
  });

  it("refuse les valeurs invalides", () => {
    for (const bad of ["", "abc", "-1", "101", "5,555", "1e2", "18 %"])
      expect(percentToBp(bad)).toBeNull();
  });

  it("fait l'aller-retour", () => {
    expect(bpToPercentText(1800)).toBe("18");
    expect(bpToPercentText(550)).toBe("5,5");
    expect(percentToBp(bpToPercentText(525))).toBe(525);
  });
});

describe("parseCountryRatesText", () => {
  it("lit des paires pays=taux séparées par ; ou retour à la ligne", () => {
    expect(parseCountryRatesText("ci=18; SN=5,5\nGH=15")).toEqual({
      ok: true,
      rates: { CI: 1800, SN: 550, GH: 1500 },
    });
    expect(parseCountryRatesText("")).toEqual({ ok: true, rates: {} });
  });

  it("signale une entrée invalide avec un message lisible", () => {
    const result = parseCountryRatesText("CI=18; CIV=10");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("CIV=10");
  });

  it("fait l'aller-retour avec le formatage", () => {
    const text = formatCountryRatesText({ CI: 1800, SN: 550 });
    expect(text).toBe("CI=18; SN=5,5");
    expect(parseCountryRatesText(text)).toEqual({ ok: true, rates: { CI: 1800, SN: 550 } });
  });
});

describe("complianceFormSchema", () => {
  it("accepte les valeurs en vigueur", () => {
    expect(complianceFormSchema.safeParse(toFormValues(settings)).success).toBe(true);
  });

  it("refuse un taux, un pays ou un entier invalide", () => {
    const base = toFormValues(settings);
    expect(complianceFormSchema.safeParse({ ...base, taxRate: "abc" }).success).toBe(false);
    expect(complianceFormSchema.safeParse({ ...base, countryRates: "XXX=1" }).success).toBe(false);
    expect(complianceFormSchema.safeParse({ ...base, refundMaxDays: "400" }).success).toBe(false);
    expect(complianceFormSchema.safeParse({ ...base, refundMaxProgress: "101" }).success).toBe(
      false,
    );
    expect(complianceFormSchema.safeParse({ ...base, refundMaxPerLearnerYear: "-1" }).success).toBe(
      false,
    );
    expect(complianceFormSchema.safeParse({ ...base, legalNote: "x".repeat(501) }).success).toBe(
      false,
    );
  });
});

describe("buildCompliancePatch", () => {
  it("ne renvoie rien quand rien n'a changé", () => {
    expect(buildCompliancePatch(settings, toFormValues(settings))).toEqual({});
  });

  it("ne renvoie que les champs modifiés, en points de base", () => {
    const values = {
      ...toFormValues(settings),
      taxRate: "5,5",
      refundMaxDays: "14",
      legalNote: "  Nouvelle mention ",
    };
    expect(buildCompliancePatch(settings, values)).toEqual({
      tax: { defaultRateBp: 550, legalNote: "Nouvelle mention" },
      refund: { maxDays: 14 },
    });
  });

  it("ignore l'ordre des pays et détecte un changement de taux par pays", () => {
    const same = { ...toFormValues(settings), countryRates: "GH=15; CI=18" };
    expect(buildCompliancePatch(settings, same)).toEqual({});
    const changed = { ...toFormValues(settings), countryRates: "CI=18; GH=15; SN=18" };
    expect(buildCompliancePatch(settings, changed)).toEqual({
      tax: { countryRatesBp: { CI: 1800, GH: 1500, SN: 1800 } },
    });
  });

  it("détecte l'activation de la TVA et le changement de régime", () => {
    const values = { ...toFormValues(settings), taxEnabled: false, mode: "EXCLUSIVE" as const };
    expect(buildCompliancePatch(settings, values)).toEqual({
      tax: { enabled: false, mode: "EXCLUSIVE" },
    });
  });
});
