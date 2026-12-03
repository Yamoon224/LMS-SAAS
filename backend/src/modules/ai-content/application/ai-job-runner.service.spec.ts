import type { CoursesFacade } from "@modules/courses/courses.facade";
import { NotFoundDomainError } from "@shared/errors";

import { AiCreditsInsufficientError, AiRateLimitedError } from "../domain/ai-content.errors";
import type { AiJobRepositoryPort, AiJobUpdate, AiJobView, NewAiJob } from "../domain/ai-job";

import { AiJobRunner } from "./ai-job-runner.service";
import type { GenerateCourseOutlineUseCase } from "./generate-course-outline.use-case";
import type { GenerateExamUseCase } from "./generate-exam.use-case";
import type { GenerateModuleContentUseCase } from "./generate-module-content.use-case";
import type { GenerateQuizUseCase } from "./generate-quiz.use-case";

class MemoryJobs implements AiJobRepositoryPort {
  readonly rows = new Map<string, AiJobView & { tenantId: string }>();
  readonly history: AiJobUpdate[] = [];
  private sequence = 0;

  async create(job: NewAiJob): Promise<AiJobView> {
    this.sequence += 1;
    const view: AiJobView & { tenantId: string } = {
      id: `j${this.sequence}`,
      tenantId: job.tenantId,
      type: job.type,
      courseId: job.courseId,
      status: "QUEUED",
      progress: 0,
      total: job.total,
      stepLabel: null,
      result: null,
      errorCode: null,
      errorMessage: null,
      createdAt: new Date(),
      startedAt: null,
      finishedAt: null,
    };
    this.rows.set(view.id, view);
    return view;
  }

  async findInTenant(jobId: string, tenantId: string): Promise<AiJobView | null> {
    const row = this.rows.get(jobId);
    return row && row.tenantId === tenantId ? row : null;
  }

  async listForCourse(courseId: string, tenantId: string): Promise<AiJobView[]> {
    return [...this.rows.values()].filter(
      (row) => row.courseId === courseId && row.tenantId === tenantId,
    );
  }

  async update(jobId: string, patch: AiJobUpdate): Promise<void> {
    this.history.push(patch);
    const row = this.rows.get(jobId);
    if (row) Object.assign(row, patch);
  }

  async failUnfinished(errorCode: string, errorMessage: string): Promise<number> {
    let count = 0;
    for (const row of this.rows.values()) {
      if (row.status === "QUEUED" || row.status === "RUNNING") {
        Object.assign(row, { status: "FAILED", errorCode, errorMessage });
        count += 1;
      }
    }
    return count;
  }
}

const actor = { tenantId: "t1", userId: "u1" };
const plan = {
  modules: [
    { title: "M1", lessons: [{ title: "L1" }] },
    { title: "M2", lessons: [{ title: "L2" }] },
    { title: "M3", lessons: [{ title: "L3" }] },
  ],
};

function build() {
  const jobs = new MemoryJobs();
  const courses = {
    assertCourseInTenant: jest.fn().mockResolvedValue(undefined),
  } as unknown as jest.Mocked<CoursesFacade>;
  const outline = {
    execute: jest.fn().mockResolvedValue({ subtitle: "s" }),
  } as unknown as jest.Mocked<GenerateCourseOutlineUseCase>;
  const moduleContent = {
    execute: jest.fn().mockImplementation(async (input: { module: { title: string } }) => ({
      moduleId: `id-${input.module.title}`,
      lessons: 1,
      questions: 4,
    })),
  } as unknown as jest.Mocked<GenerateModuleContentUseCase>;
  const exam = {
    execute: jest.fn().mockResolvedValue({ examId: "e1", questions: 9 }),
  } as unknown as jest.Mocked<GenerateExamUseCase>;
  const quiz = {
    execute: jest.fn().mockResolvedValue({ quizId: "q1", questions: 5 }),
  } as unknown as jest.Mocked<GenerateQuizUseCase>;
  const runner = new AiJobRunner(jobs, courses, outline, moduleContent, exam, quiz);
  const sleeps: number[] = [];
  runner.sleep = async (ms) => {
    sleeps.push(ms);
  };
  return { jobs, courses, outline, moduleContent, exam, quiz, runner, sleeps };
}

describe("AiJobRunner", () => {
  it("rend la main tout de suite : la tâche est créée en file avant tout travail", async () => {
    const ctx = build();
    let release: () => void = () => undefined;
    ctx.runner.schedule = (task) => {
      release = task;
    };
    const job = await ctx.runner.submitExam("c1", actor, { questionsCount: 9 });
    expect(job.status).toBe("QUEUED");
    expect(ctx.exam.execute).not.toHaveBeenCalled();
    release();
    await ctx.runner.drain();
    expect(ctx.exam.execute).toHaveBeenCalledWith({ courseId: "c1", ...actor, questionsCount: 9 });
    expect(ctx.jobs.rows.get(job.id)).toMatchObject({
      status: "DONE",
      progress: 1,
      result: { examId: "e1", questions: 9 },
    });
  });

  it("génère les modules du plan un par un en publiant la progression", async () => {
    const ctx = build();
    const job = await ctx.runner.submitCourse("c1", actor, plan);
    await ctx.runner.drain();
    const done = ctx.jobs.rows.get(job.id);
    expect(done).toMatchObject({ status: "DONE", total: 3, progress: 3 });
    expect((done?.result as { modules: unknown[] }).modules).toHaveLength(3);
    expect(ctx.moduleContent.execute.mock.calls.map((call) => call[0].module.title)).toEqual([
      "M1",
      "M2",
      "M3",
    ]);
    const progressions = ctx.jobs.history
      .map((update) => update.progress)
      .filter((value) => value !== undefined);
    expect(progressions).toEqual([0, 1, 1, 2, 2, 3, 3]);
  });

  it("s'arrête à la première erreur et garde les modules déjà créés", async () => {
    const ctx = build();
    ctx.moduleContent.execute
      .mockResolvedValueOnce({ moduleId: "a", lessons: 1, questions: 4 })
      .mockRejectedValueOnce(new AiCreditsInsufficientError(100, 10));
    const job = await ctx.runner.submitCourse("c1", actor, plan);
    await ctx.runner.drain();
    expect(ctx.jobs.rows.get(job.id)).toMatchObject({
      status: "FAILED",
      errorCode: "CREDITS_INSUFFISANTS",
      result: { modules: [{ title: "M1", moduleId: "a" }], failedModule: "M2" },
    });
    expect(ctx.moduleContent.execute).toHaveBeenCalledTimes(2);
  });

  it("retente une étape bloquée par la limite de débit après le délai annoncé", async () => {
    const ctx = build();
    ctx.moduleContent.execute
      .mockRejectedValueOnce(new AiRateLimitedError("user", "minute", 20))
      .mockResolvedValue({ moduleId: "ok", lessons: 1, questions: 4 });
    const job = await ctx.runner.submitCourse("c1", actor, { modules: plan.modules.slice(0, 1) });
    await ctx.runner.drain();
    expect(ctx.jobs.rows.get(job.id)?.status).toBe("DONE");
    expect(ctx.sleeps).toEqual([21_000]);
    expect(ctx.moduleContent.execute).toHaveBeenCalledTimes(2);
  });

  it("abandonne si le délai de la limite dépasse deux minutes", async () => {
    const ctx = build();
    ctx.moduleContent.execute.mockRejectedValue(new AiRateLimitedError("tenant", "day", 3600));
    const job = await ctx.runner.submitCourse("c1", actor, { modules: plan.modules.slice(0, 1) });
    await ctx.runner.drain();
    expect(ctx.jobs.rows.get(job.id)).toMatchObject({
      status: "FAILED",
      errorCode: "IA_LIMITE_ATTEINTE",
    });
    expect(ctx.sleeps).toEqual([]);
  });

  it("masque le détail d'une erreur inattendue", async () => {
    const ctx = build();
    ctx.exam.execute.mockRejectedValue(new Error("connexion à la base perdue: mot de passe"));
    const job = await ctx.runner.submitExam("c1", actor, {});
    await ctx.runner.drain();
    const failed = ctx.jobs.rows.get(job.id);
    expect(failed).toMatchObject({ status: "FAILED", errorCode: "ERREUR_INTERNE" });
    expect(failed?.errorMessage).not.toContain("mot de passe");
  });

  it("refuse de créer une tâche pour une formation d'une autre entreprise", async () => {
    const ctx = build();
    ctx.courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("introuvable"));
    await expect(ctx.runner.submitOutline("c1", actor, {})).rejects.toBeInstanceOf(
      NotFoundDomainError,
    );
    expect(ctx.jobs.rows.size).toBe(0);
  });

  it("n'expose une tâche qu'à son entreprise", async () => {
    const ctx = build();
    const job = await ctx.runner.submitQuiz("m1", actor, { questionsCount: 5 });
    await ctx.runner.drain();
    expect((await ctx.runner.get(job.id, "t1")).status).toBe("DONE");
    await expect(ctx.runner.get(job.id, "t2")).rejects.toBeInstanceOf(NotFoundDomainError);
  });

  it("marque en échec au démarrage les tâches interrompues, sans les rejouer", async () => {
    const ctx = build();
    ctx.runner.schedule = () => undefined; // la tâche reste en file, comme après un arrêt brutal
    const job = await ctx.runner.submitOutline("c1", actor, {});
    await ctx.runner.onModuleInit();
    expect(ctx.jobs.rows.get(job.id)).toMatchObject({
      status: "FAILED",
      errorCode: "GENERATION_INTERROMPUE",
    });
    expect(ctx.outline.execute).not.toHaveBeenCalled();
  });
});
