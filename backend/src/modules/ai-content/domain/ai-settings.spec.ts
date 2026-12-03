import {
  DEFAULT_AI_SETTINGS,
  InvalidAiSettingError,
  planAiSettingsChange,
  resolveAiSettings,
} from "./ai-settings";

const now = new Date("2026-06-01T00:00:00Z");

describe("resolveAiSettings", () => {
  it("renvoie les défauts sans ligne", () => {
    expect(resolveAiSettings([], now)).toEqual(DEFAULT_AI_SETTINGS);
  });

  it("retient la ligne la plus récente dont la date d'effet est passée", () => {
    const settings = resolveAiSettings(
      [
        { key: "AI_COST_QUIZ", value: "10", effectiveFrom: new Date("2026-01-01") },
        { key: "AI_COST_QUIZ", value: "25", effectiveFrom: new Date("2026-03-01") },
        { key: "AI_COST_QUIZ", value: "99", effectiveFrom: new Date("2027-01-01") },
        { key: "AI_LIMIT_USER_PER_DAY", value: "7", effectiveFrom: new Date("2026-02-01") },
      ],
      now,
    );
    expect(settings.costs.quiz).toBe(25);
    expect(settings.limits.userPerDay).toBe(7);
    expect(settings.costs.exam).toBe(DEFAULT_AI_SETTINGS.costs.exam);
  });

  it("retombe sur le défaut pour une valeur stockée illisible", () => {
    const settings = resolveAiSettings(
      [
        { key: "AI_COST_EXAM", value: "abc", effectiveFrom: new Date("2026-01-01") },
        { key: "AI_LIMIT_TENANT_PER_MINUTE", value: "0", effectiveFrom: new Date("2026-01-01") },
      ],
      now,
    );
    expect(settings.costs.exam).toBe(DEFAULT_AI_SETTINGS.costs.exam);
    expect(settings.limits.tenantPerMinute).toBe(DEFAULT_AI_SETTINGS.limits.tenantPerMinute);
  });
});

describe("planAiSettingsChange", () => {
  it("ne retient que les valeurs modifiées", () => {
    const changes = planAiSettingsChange(DEFAULT_AI_SETTINGS, {
      costs: { quiz: 40, exam: 90 },
      limits: { userPerMinute: 2 },
    });
    expect(changes).toEqual([
      { key: "AI_COST_EXAM", value: 90 },
      { key: "AI_LIMIT_USER_PER_MINUTE", value: 2 },
    ]);
  });

  it("autorise un coût nul mais refuse une limite nulle, un coût négatif ou non entier", () => {
    expect(planAiSettingsChange(DEFAULT_AI_SETTINGS, { costs: { outline: 0 } })).toHaveLength(1);
    expect(() =>
      planAiSettingsChange(DEFAULT_AI_SETTINGS, { limits: { tenantPerDay: 0 } }),
    ).toThrow(InvalidAiSettingError);
    expect(() => planAiSettingsChange(DEFAULT_AI_SETTINGS, { costs: { quiz: -1 } })).toThrow(
      InvalidAiSettingError,
    );
    expect(() => planAiSettingsChange(DEFAULT_AI_SETTINGS, { costs: { quiz: 1.5 } })).toThrow(
      InvalidAiSettingError,
    );
  });
});
