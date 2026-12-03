import type { CoursesFacade } from "@modules/courses/courses.facade";

import {
  AiInvalidResponseError,
  AiNotConfiguredError,
  ExamHasAttemptsError,
  CourseWithoutModuleError,
} from "../domain/ai-content.errors";
import type { AiContentRepositoryPort } from "../domain/ai-content.repository.port";
import type { ContentGeneratorPort } from "../domain/content-generator.port";

import { buildBilling } from "./ai-billing.fixture";
import { GenerateCourseOutlineUseCase } from "./generate-course-outline.use-case";
import { GenerateExamUseCase } from "./generate-exam.use-case";
import { GenerateModuleContentUseCase } from "./generate-module-content.use-case";
import { GetAiContentStatusUseCase } from "./get-ai-content-status.use-case";

const WORDS = Array.from({ length: 60 }, (_, i) => `mot${i}`).join(" ");
const question = {
  type: "SINGLE_CHOICE",
  statement: "Question ?",
  options: [
    { label: "A", isCorrect: true },
    { label: "B", isCorrect: false },
  ],
};

function build(
  options: {
    available?: boolean;
    response?: string;
    status?: string;
    modules?: number;
    examHasAttempts?: boolean;
  } = {},
) {
  const generator: jest.Mocked<ContentGeneratorPort> = {
    isAvailable: jest.fn().mockResolvedValue(options.available ?? true),
    generate: jest.fn().mockResolvedValue(options.response ?? "{}"),
  };
  const courses = {
    findByIdInTenant: jest.fn().mockResolvedValue({
      title: "Communication",
      subtitle: null,
      description: null,
      sourceLocale: "fr",
      status: options.status ?? "DRAFT",
    }),
  } as unknown as jest.Mocked<CoursesFacade>;
  const repository: jest.Mocked<AiContentRepositoryPort> = {
    createModule: jest.fn().mockResolvedValue({ moduleId: "m1", lessons: 3, questions: 4 }),
    readContentDigest: jest.fn().mockResolvedValue({
      modules: Array.from({ length: options.modules ?? 1 }, () => ({
        title: "M",
        lessons: [{ title: "L", text: "t" }],
      })),
    }),
    saveExamQuestions: jest.fn().mockResolvedValue({ examId: "e1", questions: 2 }),
    readModuleDigest: jest.fn().mockResolvedValue({ title: "M", lessons: [] }),
    quizHasAttempts: jest.fn().mockResolvedValue(false),
    examHasAttempts: jest.fn().mockResolvedValue(options.examHasAttempts ?? false),
    saveQuizQuestions: jest.fn().mockResolvedValue({ quizId: "q1", questions: 0 }),
    readReviewStatus: jest.fn().mockResolvedValue({ modules: [], exam: false, pendingCount: 0 }),
    markReviewed: jest.fn().mockResolvedValue(0),
  };
  const renderer = { render: jest.fn().mockResolvedValue(Buffer.from("%PDF-1.4 test")) };
  const assets = {
    storeImage: jest.fn().mockResolvedValue("https://api.test/v1/assets/logos/cover.png"),
    storePdf: jest.fn().mockResolvedValue("https://api.test/v1/assets/logos/fiche.pdf"),
    remove: jest.fn().mockResolvedValue(undefined),
  };
  const images = {
    isAvailable: jest.fn().mockResolvedValue(true),
    generate: jest.fn().mockResolvedValue(Buffer.from("img")),
  };
  const { billing, credits } = buildBilling();
  return { generator, courses, repository, billing, credits, renderer, assets, images };
}

describe("GetAiContentStatusUseCase", () => {
  it("reflète la présence d'une clé API", async () => {
    const on = build({ available: true });
    expect(await new GetAiContentStatusUseCase(on.generator, on.images).execute()).toEqual({
      available: true,
      coverAvailable: true,
    });
    const off = build({ available: false });
    off.images.isAvailable.mockResolvedValue(false);
    expect(await new GetAiContentStatusUseCase(off.generator, off.images).execute()).toEqual({
      available: false,
      coverAvailable: false,
    });
  });
});

describe("GenerateCourseOutlineUseCase", () => {
  const outline = JSON.stringify({
    subtitle: "s",
    description: "d",
    category: "c",
    level: "beginner",
    estimatedDurationMinutes: 120,
    modules: [{ title: "M1", description: "d", lessons: [{ title: "L1" }] }],
  });

  it("demande un plan dans la langue du cours et ne persiste rien", async () => {
    const ctx = build({ response: `\`\`\`json\n${outline}\n\`\`\`` });
    const result = await new GenerateCourseOutlineUseCase(
      ctx.courses,
      ctx.generator,
      ctx.billing,
    ).execute({
      courseId: "c1",
      tenantId: "t1",
      userId: "u1",
    });
    expect(result.modules).toHaveLength(1);
    const request = ctx.generator.generate.mock.calls[0]?.[0];
    expect(request?.system).toContain("français");
    expect(request?.user).toContain("Communication");
    expect(ctx.repository.createModule).not.toHaveBeenCalled();
  });

  it("lève IA_NON_CONFIGUREE sans clé, sans appeler le fournisseur", async () => {
    const ctx = build({ available: false });
    await expect(
      new GenerateCourseOutlineUseCase(ctx.courses, ctx.generator, ctx.billing).execute({
        courseId: "c1",
        tenantId: "t1",
        userId: "u1",
      }),
    ).rejects.toBeInstanceOf(AiNotConfiguredError);
    expect(ctx.generator.generate).not.toHaveBeenCalled();
  });

  it("lève IA_REPONSE_INVALIDE sur une réponse illisible", async () => {
    const ctx = build({ response: "Désolé, impossible." });
    await expect(
      new GenerateCourseOutlineUseCase(ctx.courses, ctx.generator, ctx.billing).execute({
        courseId: "c1",
        tenantId: "t1",
        userId: "u1",
      }),
    ).rejects.toBeInstanceOf(AiInvalidResponseError);
  });
});

describe("GenerateModuleContentUseCase", () => {
  const input = {
    courseId: "c1",
    tenantId: "t1",
    userId: "u1",
    module: { title: "Les bases", lessons: [{ title: "L1" }, { title: "L2" }, { title: "L3" }] },
  };
  const valid = JSON.stringify({
    lessons: [
      { html: `<p>${WORDS}</p>` },
      { html: `<p>${WORDS}</p>` },
      { html: `<p>${WORDS}</p>` },
    ],
    resources: { html: `<p>${WORDS}</p>` },
    quiz: [question, question, question, question],
  });

  it("valide puis enregistre le module avec ses leçons et son quiz", async () => {
    const ctx = build({ response: valid });
    const result = await new GenerateModuleContentUseCase(
      ctx.courses,
      ctx.generator,
      ctx.repository,
      ctx.billing,
      ctx.renderer,
      ctx.assets,
    ).execute(input);
    expect(result).toEqual({ moduleId: "m1", lessons: 3, questions: 4 });
    const saved = ctx.repository.createModule.mock.calls[0]?.[1];
    expect(saved?.lessons.map((l) => l.title)).toEqual([
      "L1",
      "L2",
      "L3",
      "Ressources et exercices",
    ]);
    expect(saved?.quiz).toHaveLength(4);
  });

  it("joint un PDF téléchargeable rattaché au module", async () => {
    const ctx = build({ response: valid });
    await new GenerateModuleContentUseCase(
      ctx.courses,
      ctx.generator,
      ctx.repository,
      ctx.billing,
      ctx.renderer,
      ctx.assets,
    ).execute(input);
    expect(ctx.renderer.render).toHaveBeenCalledTimes(1);
    expect(ctx.assets.storePdf).toHaveBeenCalledTimes(1);
    const saved = ctx.repository.createModule.mock.calls[0]?.[1];
    expect(saved?.downloads).toEqual([
      expect.objectContaining({ url: "https://api.test/v1/assets/logos/fiche.pdf" }),
    ]);
  });

  it("supprime le PDF stocké quand l'écriture du module échoue, sans masquer l'erreur", async () => {
    const ctx = build({ response: valid });
    ctx.repository.createModule.mockRejectedValue(new Error("transaction annulée"));
    await expect(
      new GenerateModuleContentUseCase(
        ctx.courses,
        ctx.generator,
        ctx.repository,
        ctx.billing,
        ctx.renderer,
        ctx.assets,
      ).execute(input),
    ).rejects.toThrow("transaction annulée");
    expect(ctx.assets.storePdf).toHaveBeenCalledTimes(1);
    expect(ctx.assets.remove).toHaveBeenCalledWith("https://api.test/v1/assets/logos/fiche.pdf");
  });

  it("garde l'erreur d'origine même si la suppression du PDF échoue", async () => {
    const ctx = build({ response: valid });
    ctx.repository.createModule.mockRejectedValue(new Error("transaction annulée"));
    ctx.assets.remove.mockRejectedValue(new Error("disque en lecture seule"));
    await expect(
      new GenerateModuleContentUseCase(
        ctx.courses,
        ctx.generator,
        ctx.repository,
        ctx.billing,
        ctx.renderer,
        ctx.assets,
      ).execute(input),
    ).rejects.toThrow("transaction annulée");
  });

  it("garde le module sans PDF si le rendu échoue", async () => {
    const ctx = build({ response: valid });
    ctx.renderer.render.mockRejectedValue(new Error("police introuvable"));
    await new GenerateModuleContentUseCase(
      ctx.courses,
      ctx.generator,
      ctx.repository,
      ctx.billing,
      ctx.renderer,
      ctx.assets,
    ).execute(input);
    expect(ctx.assets.storePdf).not.toHaveBeenCalled();
    expect(ctx.repository.createModule.mock.calls[0]?.[1]?.downloads).toEqual([]);
  });

  it("ne produit pas de PDF sans ressources demandées", async () => {
    const ctx = build({
      response: JSON.stringify({
        lessons: [
          { html: `<p>${WORDS}</p>` },
          { html: `<p>${WORDS}</p>` },
          { html: `<p>${WORDS}</p>` },
        ],
        quiz: [question, question, question, question],
      }),
    });
    await new GenerateModuleContentUseCase(
      ctx.courses,
      ctx.generator,
      ctx.repository,
      ctx.billing,
      ctx.renderer,
      ctx.assets,
    ).execute({ ...input, withResources: false });
    expect(ctx.renderer.render).not.toHaveBeenCalled();
  });

  it("n'écrit rien quand la sortie de l'IA est invalide", async () => {
    const ctx = build({ response: JSON.stringify({ lessons: [{ html: "<p>trop court</p>" }] }) });
    await expect(
      new GenerateModuleContentUseCase(
        ctx.courses,
        ctx.generator,
        ctx.repository,
        ctx.billing,
        ctx.renderer,
        ctx.assets,
      ).execute(input),
    ).rejects.toBeInstanceOf(AiInvalidResponseError);
    expect(ctx.repository.createModule).not.toHaveBeenCalled();
  });

  it("accepte une formation déjà publiée", async () => {
    const ctx = build({ status: "PUBLISHED", response: valid });
    await new GenerateModuleContentUseCase(
      ctx.courses,
      ctx.generator,
      ctx.repository,
      ctx.billing,
      ctx.renderer,
      ctx.assets,
    ).execute(input);
    expect(ctx.repository.createModule).toHaveBeenCalled();
  });
});

describe("GenerateExamUseCase", () => {
  const response = JSON.stringify({
    questions: [question, question, question, question, question, question],
  });

  it("génère l'examen à partir du contenu existant et le remplace", async () => {
    const ctx = build({ response });
    const result = await new GenerateExamUseCase(
      ctx.courses,
      ctx.generator,
      ctx.repository,
      ctx.billing,
    ).execute({ courseId: "c1", tenantId: "t1", userId: "u1", questionsCount: 6 });
    expect(result).toEqual({ examId: "e1", questions: 2 });
    expect(ctx.repository.saveExamQuestions.mock.calls[0]?.[1]).toHaveLength(6);
    expect(ctx.generator.generate.mock.calls[0]?.[0].user).toContain("Module 1 : M");
  });

  it("refuse une formation sans module ou non brouillon", async () => {
    const empty = build({ response, modules: 0 });
    await expect(
      new GenerateExamUseCase(
        empty.courses,
        empty.generator,
        empty.repository,
        empty.billing,
      ).execute({
        courseId: "c1",
        tenantId: "t1",
        userId: "u1",
      }),
    ).rejects.toBeInstanceOf(CourseWithoutModuleError);
    expect(empty.repository.saveExamQuestions).not.toHaveBeenCalled();
  });

  it("accepte une formation publiée mais refuse de remplacer un examen déjà passé", async () => {
    const published = build({ response, status: "PUBLISHED" });
    await new GenerateExamUseCase(
      published.courses,
      published.generator,
      published.repository,
      published.billing,
    ).execute({
      courseId: "c1",
      tenantId: "t1",
      userId: "u1",
      questionsCount: 6,
    });
    expect(published.repository.saveExamQuestions).toHaveBeenCalled();

    const taken = build({ response, examHasAttempts: true });
    await expect(
      new GenerateExamUseCase(
        taken.courses,
        taken.generator,
        taken.repository,
        taken.billing,
      ).execute({
        courseId: "c1",
        tenantId: "t1",
        userId: "u1",
        mode: "replace",
      }),
    ).rejects.toBeInstanceOf(ExamHasAttemptsError);
    expect(taken.generator.generate).not.toHaveBeenCalled();

    // Ajouter des questions reste permis même quand l'examen a déjà des tentatives.
    await new GenerateExamUseCase(
      taken.courses,
      taken.generator,
      taken.repository,
      taken.billing,
    ).execute({
      courseId: "c1",
      tenantId: "t1",
      userId: "u1",
      questionsCount: 6,
    });
    expect(taken.repository.saveExamQuestions.mock.calls[0]?.[2]).toBe("append");
  });

  it("n'écrit pas l'examen quand il y a trop peu de questions valides", async () => {
    const ctx = build({ response: JSON.stringify({ questions: [question] }) });
    await expect(
      new GenerateExamUseCase(ctx.courses, ctx.generator, ctx.repository, ctx.billing).execute({
        courseId: "c1",
        tenantId: "t1",
        userId: "u1",
      }),
    ).rejects.toBeInstanceOf(AiInvalidResponseError);
    expect(ctx.repository.saveExamQuestions).not.toHaveBeenCalled();
  });
});
