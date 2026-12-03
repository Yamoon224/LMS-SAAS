import type { AiRevenueReaderPort, AiSettingsRepositoryPort } from "../domain/ai-billing.ports";
import { DEFAULT_AI_SETTINGS, InvalidAiSettingError } from "../domain/ai-settings";
import type { StoredAiSettingRow } from "../domain/ai-settings";

import {
  GetAiRevenueUseCase,
  GetAiSettingsUseCase,
  UpdateAiSettingsUseCase,
} from "./ai-settings.use-cases";

function build(rows: StoredAiSettingRow[] = []) {
  const repository: jest.Mocked<AiSettingsRepositoryPort> = {
    listRows: jest.fn().mockImplementation(async () => rows),
    append: jest.fn().mockImplementation(async (changes, effectiveFrom: Date) => {
      for (const change of changes) {
        rows.push({ key: change.key, value: String(change.value), effectiveFrom });
      }
    }),
    listHistory: jest.fn().mockResolvedValue([]),
  };
  const get = new GetAiSettingsUseCase(repository);
  return { repository, get, update: new UpdateAiSettingsUseCase(repository, get) };
}

describe("GetAiSettingsUseCase", () => {
  it("met en cache puis relit après invalidation", async () => {
    const { repository, get } = build();
    await get.execute();
    await get.execute();
    expect(repository.listRows).toHaveBeenCalledTimes(1);
    get.invalidate();
    await get.execute();
    expect(repository.listRows).toHaveBeenCalledTimes(2);
  });

  it("renvoie une copie : la modifier ne pollue pas le cache", async () => {
    const { get } = build();
    const first = await get.execute();
    first.costs.quiz = 9999;
    expect((await get.execute()).costs.quiz).toBe(DEFAULT_AI_SETTINGS.costs.quiz);
  });
});

describe("UpdateAiSettingsUseCase", () => {
  it("écrit les seuls changements, versionnés, et renvoie les nouveaux paramètres", async () => {
    const { repository, update } = build();
    const settings = await update.execute(
      { costs: { quiz: 55, exam: DEFAULT_AI_SETTINGS.costs.exam }, limits: { userPerDay: 12 } },
      "admin1",
    );
    expect(repository.append).toHaveBeenCalledWith(
      [
        { key: "AI_COST_QUIZ", value: 55 },
        { key: "AI_LIMIT_USER_PER_DAY", value: 12 },
      ],
      expect.any(Date),
      "admin1",
    );
    expect(settings.costs.quiz).toBe(55);
    expect(settings.limits.userPerDay).toBe(12);
  });

  it("n'écrit rien pour une valeur identique", async () => {
    const { repository, update } = build();
    await update.execute({ costs: { quiz: DEFAULT_AI_SETTINGS.costs.quiz } }, "admin1");
    expect(repository.append).not.toHaveBeenCalled();
  });

  it("refuse une valeur invalide sans aucune écriture partielle", async () => {
    const { repository, update } = build();
    await expect(
      update.execute({ costs: { quiz: 10 }, limits: { tenantPerDay: 0 } }, "admin1"),
    ).rejects.toBeInstanceOf(InvalidAiSettingError);
    expect(repository.append).not.toHaveBeenCalled();
  });
});

describe("GetAiRevenueUseCase", () => {
  it("totalise les crédits mensuels sur les 12 derniers mois", async () => {
    const reader: jest.Mocked<AiRevenueReaderPort> = {
      monthlyGenerationCredits: jest.fn().mockResolvedValue([
        { month: "2026-10", credits: 300, generations: 4 },
        { month: "2026-11", credits: 120, generations: 2 },
      ]),
    };
    const result = await new GetAiRevenueUseCase(reader).execute(new Date("2026-12-03T10:00:00Z"));
    expect(result.totalCredits).toBe(420);
    expect(reader.monthlyGenerationCredits).toHaveBeenCalledWith(new Date("2026-01-01T00:00:00Z"));
  });
});
