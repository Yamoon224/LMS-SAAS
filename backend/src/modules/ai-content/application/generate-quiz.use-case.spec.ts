import type { CourseContentFacade } from "@modules/course-content/course-content.facade";
import type { CoursesFacade } from "@modules/courses/courses.facade";

import {
  AiNotConfiguredError,
  ModuleWithoutLessonError,
  QuizHasAttemptsError,
} from "../domain/ai-content.errors";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";

import { buildBilling } from "./ai-billing.fixture";
import { GenerateQuizUseCase } from "./generate-quiz.use-case";

const questions = [
  {
    type: "SINGLE_CHOICE",
    statement: "Quelle est la bonne réponse ?",
    explanation: "Parce que.",
    options: [
      { label: "A", isCorrect: true },
      { label: "B", isCorrect: false },
      { label: "C", isCorrect: false },
      { label: "D", isCorrect: false },
    ],
  },
  {
    type: "TRUE_FALSE",
    statement: "Affirmation vraie ?",
    options: [
      { label: "Vrai", isCorrect: true },
      { label: "Faux", isCorrect: false },
    ],
  },
  {
    type: "MULTIPLE_CHOICE",
    statement: "Plusieurs réponses ?",
    options: [
      { label: "X", isCorrect: true },
      { label: "Y", isCorrect: true },
      { label: "Z", isCorrect: false },
    ],
  },
];
const RESPONSE = JSON.stringify({ questions });

function build(
  options: {
    response?: string;
    status?: string;
    lessons?: { title: string; text: string }[];
    hasAttempts?: boolean;
    available?: boolean;
  } = {},
) {
  const generator: jest.Mocked<ContentGeneratorPort> = {
    isAvailable: jest.fn().mockResolvedValue(options.available ?? true),
    generate: jest.fn().mockResolvedValue(options.response ?? RESPONSE),
  };
  const content = {
    assertModuleInTenant: jest.fn().mockResolvedValue("c1"),
  } as unknown as jest.Mocked<CourseContentFacade>;
  const courses = {
    findByIdInTenant: jest.fn().mockResolvedValue({
      title: "Communication",
      sourceLocale: "fr",
      status: options.status ?? "DRAFT",
    }),
  } as unknown as jest.Mocked<CoursesFacade>;
  const repository: jest.Mocked<AiContentRepositoryPort> = {
    createModule: jest.fn(),
    readContentDigest: jest.fn(),
    saveExamQuestions: jest.fn(),
    examHasAttempts: jest.fn().mockResolvedValue(false),
    readModuleDigest: jest.fn().mockResolvedValue({
      title: "Les bases",
      lessons: options.lessons ?? [{ title: "L1", text: "Contenu de la leçon" }],
    }),
    quizHasAttempts: jest.fn().mockResolvedValue(options.hasAttempts ?? false),
    saveQuizQuestions: jest.fn().mockResolvedValue({ quizId: "q1", questions: 3 }),
    readReviewStatus: jest.fn(),
    markReviewed: jest.fn(),
  };
  const { billing, credits } = buildBilling();
  const useCase = new GenerateQuizUseCase(content, courses, generator, repository, billing);
  return { useCase, generator, content, courses, repository, billing, credits };
}

const input = { moduleId: "m1", tenantId: "t1", userId: "u1" };

describe("GenerateQuizUseCase", () => {
  it("ajoute des questions par défaut (append) et vérifie le module dans le tenant", async () => {
    const ctx = build();
    const result = await ctx.useCase.execute({ ...input, questionsCount: 5 });
    expect(result).toEqual({ quizId: "q1", questions: 3 });
    expect(ctx.content.assertModuleInTenant).toHaveBeenCalledWith("m1", "t1");
    expect(ctx.repository.saveQuizQuestions).toHaveBeenCalledWith(
      "m1",
      expect.any(Array),
      "append",
    );
    expect(ctx.repository.quizHasAttempts).not.toHaveBeenCalled();
    const request = ctx.generator.generate.mock.calls[0]?.[0];
    expect(request?.system).toContain("français");
    expect(request?.user).toContain("Contenu de la leçon");
  });

  it("remplace les questions quand le quiz n'a pas de tentatives", async () => {
    const ctx = build();
    await ctx.useCase.execute({ ...input, mode: "replace" });
    expect(ctx.repository.saveQuizQuestions).toHaveBeenCalledWith(
      "m1",
      expect.any(Array),
      "replace",
    );
  });

  it("refuse le remplacement d'un quiz avec tentatives, sans appeler l'IA", async () => {
    const ctx = build({ hasAttempts: true });
    await expect(ctx.useCase.execute({ ...input, mode: "replace" })).rejects.toBeInstanceOf(
      QuizHasAttemptsError,
    );
    expect(ctx.generator.generate).not.toHaveBeenCalled();
    expect(ctx.repository.saveQuizQuestions).not.toHaveBeenCalled();
  });

  it("autorise l'ajout même quand le quiz a des tentatives", async () => {
    const ctx = build({ hasAttempts: true });
    await ctx.useCase.execute({ ...input, mode: "append" });
    expect(ctx.repository.saveQuizQuestions).toHaveBeenCalled();
  });

  it("refuse un module sans leçon rédigée", async () => {
    for (const lessons of [[], [{ title: "L1", text: "" }]]) {
      const ctx = build({ lessons });
      await expect(ctx.useCase.execute(input)).rejects.toBeInstanceOf(ModuleWithoutLessonError);
      expect(ctx.generator.generate).not.toHaveBeenCalled();
    }
  });

  it("accepte une formation déjà publiée", async () => {
    const ctx = build({ status: "PUBLISHED" });
    await expect(ctx.useCase.execute(input)).resolves.toBeDefined();
    expect(ctx.generator.generate).toHaveBeenCalled();
  });

  it("lève IA_NON_CONFIGUREE sans clé API", async () => {
    const ctx = build({ available: false });
    await expect(ctx.useCase.execute(input)).rejects.toBeInstanceOf(AiNotConfiguredError);
    expect(ctx.repository.saveQuizQuestions).not.toHaveBeenCalled();
  });
});
