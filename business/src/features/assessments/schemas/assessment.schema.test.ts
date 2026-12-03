import { describe, expect, it } from "vitest";

import { createQuestionSchema, quizRulesSchema } from "./assessment.schema";

const base = {
  type: "SINGLE_CHOICE" as const,
  statementHtml: "<p>Énoncé</p>",
  points: 1,
  options: [
    { label: "<strong>Oui</strong>", isCorrect: true },
    { label: "Non", isCorrect: false },
  ],
};

describe("createQuestionSchema", () => {
  it("accepte une explication et des libellés mis en forme", () => {
    const result = createQuestionSchema.safeParse({
      ...base,
      explanation: "<p>Voir <em>le cours</em></p>",
    });
    expect(result.success).toBe(true);
  });

  it("refuse un libellé vide et une question sans bonne réponse", () => {
    expect(
      createQuestionSchema.safeParse({
        ...base,
        options: [{ label: "", isCorrect: true }, base.options[1]],
      }).success,
    ).toBe(false);
    expect(
      createQuestionSchema.safeParse({
        ...base,
        options: base.options.map((o) => ({ ...o, isCorrect: false })),
      }).success,
    ).toBe(false);
  });
});

describe("quizRulesSchema", () => {
  const rules = {
    passingScorePercent: 60,
    shuffleQuestions: true,
    shuffleAnswers: true,
    resultsDisplay: "SCORE_ONLY" as const,
    requireLiveAttendance: false,
  };

  it("accepte un poids entre 0 et 100 et refuse au-delà", () => {
    expect(quizRulesSchema.safeParse({ ...rules, weight: 3 }).success).toBe(true);
    expect(quizRulesSchema.safeParse({ ...rules, weight: 0 }).success).toBe(true);
    expect(quizRulesSchema.safeParse({ ...rules, weight: 101 }).success).toBe(false);
  });
});
