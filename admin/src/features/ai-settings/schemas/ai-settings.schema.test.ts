import { describe, expect, it } from "vitest";

import {
  buildAiSettingsFormSchema,
  buildAiSettingsPatch,
  toFormValues,
} from "./ai-settings.schema";
import type { AiSettings } from "./ai-settings.schema";

const settings: AiSettings = {
  costs: { outline: 20, module: 100, quiz: 40, exam: 80, cover: 30 },
  limits: { tenantPerMinute: 10, tenantPerDay: 200, userPerMinute: 5, userPerDay: 100 },
};
const schema = buildAiSettingsFormSchema({ maxCost: 100000, maxLimit: 100000 });

describe("ai-settings schema", () => {
  it("accepte les valeurs en vigueur", () => {
    expect(schema.safeParse(toFormValues(settings)).success).toBe(true);
  });

  it("refuse une limite nulle ou un coût non entier, accepte un coût nul", () => {
    expect(schema.safeParse({ ...toFormValues(settings), userPerDay: "0" }).success).toBe(false);
    expect(schema.safeParse({ ...toFormValues(settings), quiz: "1.5" }).success).toBe(false);
    expect(schema.safeParse({ ...toFormValues(settings), quiz: "0" }).success).toBe(true);
  });

  it("n'envoie que les champs modifiés", () => {
    const values = { ...toFormValues(settings), quiz: "55", userPerMinute: "2" };
    expect(buildAiSettingsPatch(settings, values)).toEqual({
      costs: { quiz: 55 },
      limits: { userPerMinute: 2 },
    });
    expect(buildAiSettingsPatch(settings, toFormValues(settings))).toEqual({});
  });
});
