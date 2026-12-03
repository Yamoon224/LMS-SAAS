import { CoursesFacade } from "@modules/courses/courses.facade";
import { Inject, Injectable, Logger } from "@nestjs/common";
import type { OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { NotFoundDomainError } from "@shared/errors";

import {
  AI_JOB_REPOSITORY,
  JOB_INTERRUPTED_CODE,
  describeJobError,
  retryAfterOf,
} from "../domain/ai-job";
import { CONTENT_TRANSLATION } from "../domain/content-translation.port";
import type { ContentTranslationPort } from "../domain/content-translation.port";
import type {
  AiJobRepositoryPort,
  AiJobType,
  AiJobView,
  CourseJobInput,
  CourseJobModule,
} from "../domain/ai-job";

import { GenerateCourseOutlineUseCase } from "./generate-course-outline.use-case";
import type { GenerateOutlineInput } from "./generate-course-outline.use-case";
import { GenerateExamUseCase } from "./generate-exam.use-case";
import type { GenerateExamInput } from "./generate-exam.use-case";
import { GenerateModuleContentUseCase } from "./generate-module-content.use-case";
import { GenerateQuizUseCase } from "./generate-quiz.use-case";
import type { GenerateQuizInput } from "./generate-quiz.use-case";

/** Dernière ligne du message d'erreur (Prisma met le diagnostic utile en fin de message). */
function lastLine(error: unknown): string {
  const text = error instanceof Error ? error.message : String(error);
  return text.trim().split("\n").pop() ?? text;
}

export interface JobActor {
  tenantId: string;
  userId: string;
}

/** Ce qu'une tâche peut publier pendant son exécution. */
interface JobContext {
  report(progress: number, stepLabel: string, result?: unknown): Promise<void>;
}

type JobWork = (context: JobContext) => Promise<unknown>;

/** Attente maximale acceptée avant de retenter une étape bloquée par la limite de débit. */
const MAX_RATE_LIMIT_WAIT_SECONDS = 120;
const MAX_RATE_LIMIT_RETRIES = 3;

export interface CourseJobModuleResult {
  title: string;
  moduleId: string;
  lessons: number;
  questions: number;
}

/** Erreur d'une tâche multi-étapes : porte ce qui a déjà été enregistré avant l'échec. */
class PartialJobError extends Error {
  constructor(
    readonly original: unknown,
    readonly partialResult: unknown,
  ) {
    super(original instanceof Error ? original.message : String(original));
  }
}

/**
 * Exécute les générations en arrière-plan et en garde la trace (statut, progression, résultat ou erreur) : la
 * requête HTTP rend la main tout de suite (202), le front interroge ensuite la tâche.
 *
 * Exécution dans le processus (pas de file externe) : chaque tâche appelle les cas d'usage synchrones existants,
 * donc facturation après succès, restitution, limitation de débit et modération restent EXACTEMENT les mêmes. Une
 * tâche interrompue par un arrêt du serveur est marquée en échec au démarrage suivant (jamais rejouée : un rejeu
 * pourrait débiter deux fois). Hypothèse : un seul processus backend exécute les tâches.
 */
@Injectable()
export class AiJobRunner implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(AiJobRunner.name);
  private readonly running = new Set<Promise<void>>();

  /** Planification et attente remplaçables (tests). */
  schedule: (task: () => void) => void = (task) => {
    setImmediate(task);
  };
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  constructor(
    @Inject(AI_JOB_REPOSITORY) private readonly jobs: AiJobRepositoryPort,
    private readonly courses: CoursesFacade,
    private readonly outline: GenerateCourseOutlineUseCase,
    private readonly moduleContent: GenerateModuleContentUseCase,
    private readonly exam: GenerateExamUseCase,
    private readonly quiz: GenerateQuizUseCase,
    @Inject(CONTENT_TRANSLATION) private readonly translation: ContentTranslationPort,
  ) {}

  async onModuleInit(): Promise<void> {
    // Ne doit JAMAIS empêcher le serveur de démarrer : une table absente (schéma non appliqué) ou une base
    // momentanément indisponible ne concerne que la génération IA, pas le reste de l'API.
    try {
      const count = await this.jobs.failUnfinished(
        JOB_INTERRUPTED_CODE,
        "La génération a été interrompue par un redémarrage du serveur. Les crédits ne sont débités qu'après succès : relancez-la.",
      );
      if (count > 0) {
        this.logger.warn(`${count} tâche(s) de génération interrompue(s) au démarrage.`);
      }
    } catch (error) {
      this.logger.warn(
        `Reprise des tâches de génération IA ignorée au démarrage (table ai_generation_jobs absente ? Exécutez "prisma db push" ou appliquez le schéma). Cause : ${lastLine(error)}`,
      );
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await this.drain();
  }

  /** Attend la fin des tâches en cours (arrêt propre, tests). */
  async drain(): Promise<void> {
    while (this.running.size > 0) await Promise.allSettled([...this.running]);
  }

  async get(jobId: string, tenantId: string): Promise<AiJobView> {
    const job = await this.jobs.findInTenant(jobId, tenantId);
    if (!job) throw new NotFoundDomainError("Tâche de génération introuvable.");
    return job;
  }

  async listForCourse(courseId: string, tenantId: string): Promise<AiJobView[]> {
    await this.courses.assertCourseInTenant(courseId, tenantId);
    return this.jobs.listForCourse(courseId, tenantId, 10);
  }

  submitCourse(courseId: string, actor: JobActor, input: CourseJobInput): Promise<AiJobView> {
    return this.submit(
      "course",
      courseId,
      actor,
      input,
      input.modules.length,
      (context) => this.runCourse(courseId, actor, input, context),
      input.translateTo,
    );
  }

  submitOutline(
    courseId: string,
    actor: JobActor,
    input: Omit<GenerateOutlineInput, "courseId" | "tenantId" | "userId">,
  ): Promise<AiJobView> {
    return this.submit("outline", courseId, actor, input, 1, () =>
      this.outline.execute({ courseId, ...actor, ...input }),
    );
  }

  submitExam(
    courseId: string,
    actor: JobActor,
    input: Omit<GenerateExamInput, "courseId" | "tenantId" | "userId"> & {
      translateTo?: string[];
    },
  ): Promise<AiJobView> {
    const { translateTo, ...options } = input;
    return this.submit(
      "exam",
      courseId,
      actor,
      input,
      1,
      () => this.exam.execute({ courseId, ...actor, ...options }),
      translateTo,
    );
  }

  submitModule(
    courseId: string,
    actor: JobActor,
    input: Omit<CourseJobInput, "modules"> & { module: CourseJobModule },
  ): Promise<AiJobView> {
    const { translateTo, ...options } = input;
    return this.submit(
      "module",
      courseId,
      actor,
      input,
      1,
      () => this.moduleContent.execute({ courseId, ...actor, ...options }),
      translateTo,
    );
  }

  /** Le module doit appartenir à l'entreprise : contrôlé à l'exécution par le cas d'usage du quiz. */
  submitQuiz(
    moduleId: string,
    actor: JobActor,
    input: Omit<GenerateQuizInput, "moduleId" | "tenantId" | "userId">,
  ): Promise<AiJobView> {
    return this.submit("quiz", null, actor, { moduleId, ...input }, 1, () =>
      this.quiz.execute({ moduleId, ...actor, ...input }),
    );
  }

  private async submit(
    type: AiJobType,
    courseId: string | null,
    actor: JobActor,
    input: unknown,
    total: number,
    work: JobWork,
    translateTo?: readonly string[],
  ): Promise<AiJobView> {
    if (courseId) await this.courses.assertCourseInTenant(courseId, actor.tenantId);
    const generationSteps = Math.max(1, total);
    const locales = courseId && translateTo?.length ? translateTo : [];
    // La traduction du contenu généré est une étape de plus dans la progression.
    const stepCount = generationSteps + (locales.length > 0 ? 1 : 0);
    const job = await this.jobs.create({
      tenantId: actor.tenantId,
      userId: actor.userId,
      courseId,
      type,
      total: stepCount,
      input,
    });
    const task =
      locales.length > 0 && courseId
        ? this.withTranslation(work, actor, courseId, locales, generationSteps)
        : work;
    this.start(job.id, stepCount, task);
    return job;
  }

  /**
   * Après une génération réussie, demande la traduction de la formation (fiche, leçons, questions) : estimation,
   * confirmation et débit par le module de traduction IA. Elle ne fait jamais échouer la tâche : le contenu est déjà
   * enregistré et facturé, chaque langue est rapportée dans `translations` (lancée, ignorée, crédits insuffisants).
   */
  private withTranslation(
    work: JobWork,
    actor: JobActor,
    courseId: string,
    locales: readonly string[],
    generationSteps: number,
  ): JobWork {
    return async (context) => {
      const generated = await work(context);
      await context.report(generationSteps, "Traduction du contenu");
      const translations = await this.translation.translate(actor.tenantId, courseId, locales);
      const base = generated && typeof generated === "object" ? generated : {};
      return { ...base, translations };
    };
  }

  /** Démarre le travail au prochain tour de boucle : la requête HTTP n'attend jamais la génération. */
  private start(jobId: string, stepCount: number, work: JobWork): void {
    const task: Promise<void> = new Promise<void>((resolve) => {
      this.schedule(() => {
        void this.runJob(jobId, stepCount, work).finally(resolve);
      });
    }).finally(() => this.running.delete(task));
    this.running.add(task);
  }

  private async runJob(jobId: string, stepCount: number, work: JobWork): Promise<void> {
    const context: JobContext = {
      report: (progress, stepLabel, result) =>
        this.jobs.update(jobId, {
          progress,
          stepLabel,
          ...(result !== undefined ? { result } : {}),
        }),
    };
    try {
      await this.jobs.update(jobId, {
        status: "RUNNING",
        startedAt: new Date(),
        stepLabel: "Génération en cours",
      });
      const result = await work(context);
      await this.jobs.update(jobId, {
        status: "DONE",
        progress: stepCount,
        stepLabel: null,
        result,
        finishedAt: new Date(),
      });
    } catch (error) {
      const partial = error instanceof PartialJobError ? error : null;
      const cause = partial ? partial.original : error;
      const failure = describeJobError(cause);
      if (failure.code === "ERREUR_INTERNE") {
        this.logger.error(`Tâche ${jobId} en échec : ${String(cause)}`);
      }
      await this.jobs
        .update(jobId, {
          status: "FAILED",
          errorCode: failure.code,
          errorMessage: failure.message,
          stepLabel: null,
          ...(partial ? { result: partial.partialResult } : {}),
          finishedAt: new Date(),
        })
        .catch((updateError: unknown) =>
          this.logger.error(`Mise à jour de la tâche ${jobId} impossible : ${String(updateError)}`),
        );
    }
  }

  /** Génère les modules du plan l'un après l'autre ; s'arrête à la première erreur et garde le résultat partiel. */
  private async runCourse(
    courseId: string,
    actor: JobActor,
    input: CourseJobInput,
    context: JobContext,
  ): Promise<{ modules: CourseJobModuleResult[] }> {
    const results: CourseJobModuleResult[] = [];
    for (const [index, module] of input.modules.entries()) {
      await context.report(
        index,
        `Module ${index + 1} sur ${input.modules.length} : ${module.title}`,
      );
      try {
        const created = await this.withRateLimitRetry(() =>
          this.moduleContent.execute({
            courseId,
            ...actor,
            module,
            language: input.language,
            withQuiz: input.withQuiz,
            withResources: input.withResources,
          }),
        );
        results.push({ title: module.title, ...created });
      } catch (error) {
        throw new PartialJobError(error, { modules: results, failedModule: module.title });
      }
      await context.report(index + 1, `Module ${index + 1} terminé`, { modules: results });
    }
    return { modules: results };
  }

  /** Une étape refusée par la limite de débit est retentée après le délai annoncé (3 fois au plus, 2 minutes max). */
  private async withRateLimitRetry<T>(call: () => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await call();
      } catch (error) {
        const wait = retryAfterOf(error);
        if (
          wait === null ||
          wait > MAX_RATE_LIMIT_WAIT_SECONDS ||
          attempt >= MAX_RATE_LIMIT_RETRIES
        ) {
          throw error;
        }
        await this.sleep((wait + 1) * 1000);
      }
    }
  }
}
