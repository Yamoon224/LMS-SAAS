import type { AiJob } from "../schemas/ai-content.schema";

import { aiMessageForCode } from "./ai-errors";
import type { GenerationStep } from "./generation-queue";


/** Une tâche terminée (réussie ou en échec) ne changera plus : le suivi peut s'arrêter. */
export function isFinalJob(job: Pick<AiJob, "status">): boolean {
  return job.status === "DONE" || job.status === "FAILED";
}

/** Message affichable de l'échec d'une tâche (codes métier traduits, sinon message du serveur). */
export function jobErrorMessage(job: Pick<AiJob, "errorCode" | "errorMessage">): string {
  return aiMessageForCode(job.errorCode, job.errorMessage ?? "La génération a échoué.");
}

/** Nombre de modules déjà créés par une tâche « course » (résultat partiel inclus, sinon progression). */
export function createdModulesCount(job: Pick<AiJob, "result" | "progress" | "status">): number {
  const result = job.result as { modules?: unknown[] } | null;
  if (Array.isArray(result?.modules)) return result.modules.length;
  return job.status === "DONE" ? job.progress : 0;
}

/**
 * Étapes affichées pour la génération du plan complet. `doneBefore` = modules créés par les tâches précédentes
 * (reprise après échec) ; `job` couvre les modules suivants ; `exam` est l'état de l'examen final (ou null s'il n'est
 * pas demandé).
 */
export function courseSteps(input: {
  modulesCount: number;
  doneBefore: number;
  job: AiJob | null;
  exam: { status: GenerationStep["status"]; error?: string } | null;
}): GenerationStep[] {
  const created = input.job ? createdModulesCount(input.job) : 0;
  const done = input.doneBefore + created;
  const steps: GenerationStep[] = Array.from({ length: input.modulesCount }, (_, index) => {
    const id = `module-${index}`;
    if (index < done) return { id, status: "done" };
    if (index === done && input.job) {
      if (input.job.status === "FAILED")
        return { id, status: "error", error: jobErrorMessage(input.job) };
      if (!isFinalJob(input.job)) return { id, status: "running" };
    }
    return { id, status: "pending" };
  });
  if (input.exam) {
    steps.push({
      id: "exam",
      status: input.exam.status,
      ...(input.exam.error ? { error: input.exam.error } : {}),
    });
  }
  return steps;
}

/** Texte de progression d'une tâche en cours : libellé de l'étape ou avancement. */
export function jobProgressLabel(job: Pick<AiJob, "stepLabel" | "progress" | "total">): string {
  if (job.stepLabel) return job.stepLabel;
  return `${job.progress} étape(s) sur ${job.total}`;
}

/** Pourcentage d'avancement borné (0 à 100). */
export function jobPercent(job: Pick<AiJob, "progress" | "total">): number {
  if (job.total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((job.progress / job.total) * 100)));
}

export interface PollOptions {
  intervalMs?: number;
  /** Arrête le suivi sans erreur (composant démonté) : la tâche continue côté serveur. */
  shouldStop?: () => boolean;
  sleep?: (ms: number) => Promise<void>;
  onUpdate?: (job: AiJob) => void;
  /** Tolérance aux erreurs réseau passagères avant d'abandonner le suivi. */
  maxConsecutiveErrors?: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Interroge la tâche jusqu'à son terme et renvoie son dernier état (null si le suivi est arrêté avant). Une
 * erreur réseau passagère ne casse pas le suivi : elle n'interrompt qu'après `maxConsecutiveErrors` échecs de suite.
 */
export async function pollJob(
  fetchJob: () => Promise<AiJob>,
  options: PollOptions = {},
): Promise<AiJob | null> {
  const {
    intervalMs = 1500,
    shouldStop = () => false,
    sleep = wait,
    onUpdate,
    maxConsecutiveErrors = 5,
  } = options;
  let errors = 0;
  for (;;) {
    if (shouldStop()) return null;
    try {
      const job = await fetchJob();
      errors = 0;
      onUpdate?.(job);
      if (isFinalJob(job)) return job;
    } catch (error) {
      errors += 1;
      if (errors >= maxConsecutiveErrors) throw error;
    }
    await sleep(intervalMs);
  }
}
