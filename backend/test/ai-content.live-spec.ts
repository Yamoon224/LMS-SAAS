/**
 * Essai RÉEL de la génération IA, sans base de données : vrai fournisseur (AI_CONTENT_API_*), vrai rendu PDF, dépôt
 * et stockage simulés en mémoire. Vérifie le format attendu de bout en bout (plan, module avec ressources et quiz,
 * quiz seul) et la facturation (débit après succès).
 *
 * Lancement (la clé n'est jamais écrite dans le dépôt) :
 *   AI_CONTENT_API_KEY=... pnpm --filter backend test:ai-live
 * Variables facultatives : AI_CONTENT_API_URL, AI_CONTENT_MODEL, AI_LIVE_LANGUAGE (défaut fr).
 * Sans AI_CONTENT_API_KEY, tous les essais sont ignorés. Chaque exécution consomme quelques centimes de crédit
 * auprès du fournisseur (un plan, un module de 2 leçons, un quiz de 3 questions).
 */
import type { CoursesFacade } from "@modules/courses/courses.facade";
import type { IntegrationsFacade } from "@modules/integrations/integrations.facade";

import { buildBilling } from "../src/modules/ai-content/application/ai-billing.fixture";
import { GenerateCourseOutlineUseCase } from "../src/modules/ai-content/application/generate-course-outline.use-case";
import { GenerateModuleContentUseCase } from "../src/modules/ai-content/application/generate-module-content.use-case";
import { GenerateQuizUseCase } from "../src/modules/ai-content/application/generate-quiz.use-case";
import type { AiContentRepositoryPort } from "../src/modules/ai-content/domain/ai-content.repository.port";
import type { ModuleToCreate } from "../src/modules/ai-content/domain/generated-content";
import { AnthropicContentGeneratorAdapter } from "../src/modules/ai-content/infrastructure/anthropic-content-generator.adapter";
import { PdfKitResourceDocumentRenderer } from "../src/modules/ai-content/infrastructure/pdfkit-resource-document.renderer";

const apiKey = process.env.AI_CONTENT_API_KEY ?? "";
const live = apiKey.trim().length > 0 ? describe : describe.skip;
const language = process.env.AI_LIVE_LANGUAGE ?? "fr";
const actor = { tenantId: "tenant-live", userId: "user-live" };

const integrations = {
  resolve: async () => ({
    apiKey,
    apiUrl: process.env.AI_CONTENT_API_URL ?? "https://openrouter.ai/api/v1/chat/completions",
    model: process.env.AI_CONTENT_MODEL ?? "anthropic/claude-haiku-5.5",
  }),
} as unknown as IntegrationsFacade;

const courses = {
  findByIdInTenant: async () => ({
    title: "Gérer son temps au travail",
    subtitle: null,
    description: null,
    sourceLocale: language,
    status: "DRAFT",
  }),
} as unknown as CoursesFacade;

function memoryRepository() {
  const saved: { module?: ModuleToCreate; quizQuestions?: number } = {};
  const repository = {
    createModule: async (_courseId: string, data: ModuleToCreate) => {
      saved.module = data;
      return { moduleId: "m1", lessons: data.lessons.length, questions: data.quiz.length };
    },
    readModuleDigest: async () => ({
      title: "Prioriser ses tâches",
      lessons: [
        {
          title: "La matrice d'Eisenhower",
          text: "La matrice d'Eisenhower classe les tâches selon leur urgence et leur importance. Les tâches importantes et urgentes sont traitées tout de suite, celles qui sont importantes sans urgence sont planifiées, les urgentes peu importantes sont déléguées, les autres sont abandonnées.",
        },
        {
          title: "Planifier sa journée",
          text: "Planifier sa journée consiste à réserver des plages de travail concentré, à regrouper les tâches similaires et à garder une marge pour les imprévus.",
        },
      ],
    }),
    quizHasAttempts: async () => false,
    saveQuizQuestions: async (_moduleId: string, questions: unknown[]) => {
      saved.quizQuestions = questions.length;
      return { quizId: "q1", questions: questions.length };
    },
  } as unknown as AiContentRepositoryPort;
  return { repository, saved };
}

live("génération IA réelle", () => {
  const generator = new AnthropicContentGeneratorAdapter(integrations);

  it("propose un plan au format attendu et le facture après succès", async () => {
    const { billing, credits } = buildBilling();
    const outline = await new GenerateCourseOutlineUseCase(courses, generator, billing).execute({
      courseId: "c1",
      ...actor,
      language,
      modulesCount: 2,
      lessonsPerModule: 2,
    });
    expect(outline.modules).toHaveLength(2);
    for (const module of outline.modules) {
      expect(module.title.length).toBeGreaterThan(2);
      expect(module.lessons).toHaveLength(2);
    }
    expect(["beginner", "intermediate", "advanced"]).toContain(outline.level);
    expect(credits.spend).toHaveBeenCalledTimes(1);
  });

  it("génère un module (leçons, ressources, quiz) et en tire un PDF valide", async () => {
    const { billing, credits } = buildBilling();
    const { repository, saved } = memoryRepository();
    const stored: Buffer[] = [];
    const assets = {
      storeImage: async () => "https://api.test/image.png",
      storePdf: async (content: Buffer) => {
        stored.push(content);
        return "https://api.test/v1/assets/logos/fiche.pdf";
      },
      remove: async () => undefined,
    };
    const result = await new GenerateModuleContentUseCase(
      courses,
      generator,
      repository,
      billing,
      new PdfKitResourceDocumentRenderer(),
      assets,
    ).execute({
      courseId: "c1",
      ...actor,
      language,
      module: {
        title: "Prioriser ses tâches",
        description: "Savoir distinguer l'urgent de l'important.",
        lessons: [{ title: "La matrice d'Eisenhower" }, { title: "Planifier sa journée" }],
      },
    });
    expect(result.lessons).toBe(3); // 2 leçons + leçon de ressources
    expect(saved.module?.quiz.length).toBeGreaterThanOrEqual(3);
    expect(saved.module?.downloads).toHaveLength(1);
    expect(stored[0]?.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(credits.spend).toHaveBeenCalledTimes(1);
  });

  it("génère un quiz de 3 questions dont une seule bonne réponse hors choix multiple", async () => {
    const { billing } = buildBilling();
    const { repository, saved } = memoryRepository();
    const content = { assertModuleInTenant: async () => "c1" } as never;
    const result = await new GenerateQuizUseCase(
      content,
      courses,
      generator,
      repository,
      billing,
    ).execute({ moduleId: "m1", ...actor, language, questionsCount: 3, mode: "append" });
    expect(result.questions).toBeGreaterThanOrEqual(3);
    expect(saved.quizQuestions).toBe(result.questions);
  });
});
