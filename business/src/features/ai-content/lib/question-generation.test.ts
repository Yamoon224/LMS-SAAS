import { describe, expect, it } from "vitest";

import { aiErrorMessage } from "./ai-errors";
import {
  QUESTION_COUNT_LIMITS,
  canSubmitGeneration,
  clampQuestionCount,
  generationSuccessMessage,
  languageOptions,
  replacesExisting,
} from "./question-generation";

import { ApiError } from "@/lib/api-client";

describe("question-generation", () => {
  it("borne le nombre de questions selon le type d'évaluation", () => {
    expect(clampQuestionCount("quiz", 1)).toBe(QUESTION_COUNT_LIMITS.quiz.min);
    expect(clampQuestionCount("quiz", 99)).toBe(QUESTION_COUNT_LIMITS.quiz.max);
    expect(clampQuestionCount("quiz", 5.9)).toBe(5);
    expect(clampQuestionCount("exam", 3)).toBe(6);
    expect(clampQuestionCount("exam", 50)).toBe(20);
    expect(clampQuestionCount("exam", Number.NaN)).toBe(6);
  });

  it("exige une confirmation uniquement quand des questions sont remplacées", () => {
    expect(replacesExisting("quiz", "append")).toBe(false);
    expect(replacesExisting("quiz", "replace")).toBe(true);
    expect(replacesExisting("exam", "append")).toBe(false);
    expect(replacesExisting("exam", "replace")).toBe(true);
    expect(canSubmitGeneration("quiz", "append", false)).toBe(true);
    expect(canSubmitGeneration("quiz", "replace", false)).toBe(false);
    expect(canSubmitGeneration("quiz", "replace", true)).toBe(true);
    expect(canSubmitGeneration("exam", "append", false)).toBe(true);
    expect(canSubmitGeneration("exam", "replace", false)).toBe(false);
    expect(canSubmitGeneration("exam", "replace", true)).toBe(true);
  });

  it("accorde le message de réussite et rappelle la relecture", () => {
    expect(generationSuccessMessage(1)).toBe("1 question générée, relisez-la avant publication.");
    expect(generationSuccessMessage(5)).toBe(
      "5 questions générées, relisez-les avant publication.",
    );
  });

  it("ajoute la langue source de la formation si elle n'est pas proposée", () => {
    expect(languageOptions("fr").some((option) => option.value === "fr")).toBe(true);
    expect(languageOptions("fr")).toHaveLength(languageOptions(undefined).length);
    expect(languageOptions("sw")[0]).toEqual({ value: "sw", label: "SW" });
  });
});

describe("aiErrorMessage (quiz)", () => {
  it("traduit les codes propres aux quiz", () => {
    const quizWithAttempts = new ApiError(409, "x", "QUIZ_AVEC_TENTATIVES");
    expect(aiErrorMessage(quizWithAttempts)).toContain("Ajouter aux questions existantes");
    const noLesson = new ApiError(409, "x", "MODULE_SANS_LECON");
    expect(aiErrorMessage(noLesson)).toContain("au moins une leçon");
  });
});
