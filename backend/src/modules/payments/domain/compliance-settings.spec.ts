import {
  buildComplianceChanges,
  ComplianceSettingInvalidError,
  DEFAULT_COMPLIANCE_SETTINGS,
  formatCountryRates,
  parseCountryRates,
  resolveComplianceSettings,
} from "./compliance-settings";

const now = new Date("2026-06-01T00:00:00.000Z");
const row = (key: string, value: string, date = "2026-01-01T00:00:00.000Z") => ({
  key,
  value,
  effectiveFrom: new Date(date),
});

describe("resolveComplianceSettings", () => {
  it("renvoie les défauts sûrs sans aucune ligne : TVA désactivée, politique 7 jours et 20 %", () => {
    expect(resolveComplianceSettings([], now)).toEqual(DEFAULT_COMPLIANCE_SETTINGS);
    expect(DEFAULT_COMPLIANCE_SETTINGS.tax.enabled).toBe(false);
    expect(DEFAULT_COMPLIANCE_SETTINGS.refund).toEqual({
      maxDays: 7,
      maxProgressPercent: 20,
      maxPerLearnerYear: 3,
    });
  });

  it("lit la valeur la plus récente dont la date d'effet est atteinte", () => {
    const settings = resolveComplianceSettings(
      [
        row("REFUND_MAX_DAYS", "10", "2026-01-01T00:00:00.000Z"),
        row("REFUND_MAX_DAYS", "14", "2026-03-01T00:00:00.000Z"),
        row("REFUND_MAX_DAYS", "30", "2026-12-01T00:00:00.000Z"),
      ],
      now,
    );
    expect(settings.refund.maxDays).toBe(14);
  });

  it("lit la TVA : activation, taux global, taux par pays, régime, mention", () => {
    const settings = resolveComplianceSettings(
      [
        row("TAX_ENABLED", "true"),
        row("TAX_DEFAULT_RATE_BP", "1800"),
        row("TAX_COUNTRY_RATES", "sn=1800;GH=1500"),
        row("TAX_MODE", "EXCLUSIVE"),
        row("TAX_LEGAL_NOTE", "N° TVA 123"),
      ],
      now,
    );
    expect(settings.tax).toEqual({
      enabled: true,
      defaultRateBp: 1800,
      countryRatesBp: { SN: 1800, GH: 1500 },
      mode: "EXCLUSIVE",
      legalNote: "N° TVA 123",
    });
  });

  it("retombe sur le défaut pour une valeur illisible ou hors bornes", () => {
    const settings = resolveComplianceSettings(
      [
        row("TAX_MODE", "BIZARRE"),
        row("REFUND_MAX_DAYS", "abc"),
        row("TAX_DEFAULT_RATE_BP", "99999"),
      ],
      now,
    );
    expect(settings.tax.mode).toBe("INCLUSIVE");
    expect(settings.refund.maxDays).toBe(7);
    expect(settings.tax.defaultRateBp).toBe(10_000);
  });
});

describe("parseCountryRates / formatCountryRates", () => {
  it("ignore les entrées invalides à la lecture", () => {
    expect(parseCountryRates("CI=1800;XX;BAD=5;SN=abc;BJ=20000;TG=900")).toEqual({
      CI: 1800,
      TG: 900,
    });
    expect(parseCountryRates(undefined)).toEqual({});
  });

  it("fait l'aller-retour", () => {
    expect(parseCountryRates(formatCountryRates({ CI: 1800, SN: 1800 }))).toEqual({
      CI: 1800,
      SN: 1800,
    });
  });
});

describe("buildComplianceChanges", () => {
  it("ne produit une ligne que pour les champs fournis", () => {
    expect(buildComplianceChanges({ refund: { maxDays: 14 } })).toEqual([
      { key: "REFUND_MAX_DAYS", value: "14" },
    ]);
    expect(buildComplianceChanges({})).toEqual([]);
  });

  it("normalise les codes pays en majuscules", () => {
    expect(buildComplianceChanges({ tax: { countryRatesBp: { ci: 1800 } } })).toEqual([
      { key: "TAX_COUNTRY_RATES", value: "CI=1800" },
    ]);
  });

  it("rejette tout lot dont une valeur est invalide, sans rien produire", () => {
    expect(() => buildComplianceChanges({ tax: { defaultRateBp: 20_000 } })).toThrow(
      ComplianceSettingInvalidError,
    );
    expect(() => buildComplianceChanges({ tax: { defaultRateBp: 18.5 } })).toThrow(
      ComplianceSettingInvalidError,
    );
    expect(() => buildComplianceChanges({ tax: { countryRatesBp: { CIV: 1800 } } })).toThrow(
      ComplianceSettingInvalidError,
    );
    expect(() => buildComplianceChanges({ tax: { countryRatesBp: { CI: -1 } } })).toThrow(
      ComplianceSettingInvalidError,
    );
    expect(() => buildComplianceChanges({ tax: { legalNote: "x".repeat(501) } })).toThrow(
      ComplianceSettingInvalidError,
    );
    expect(() => buildComplianceChanges({ refund: { maxProgressPercent: 101 } })).toThrow(
      ComplianceSettingInvalidError,
    );
    expect(() => buildComplianceChanges({ refund: { maxDays: 400 } })).toThrow(
      ComplianceSettingInvalidError,
    );
    expect(() => buildComplianceChanges({ tax: { mode: "AUTRE" as never } })).toThrow(
      ComplianceSettingInvalidError,
    );
  });
});
