import { DomainError } from "@shared/errors";

export const AI_JOB_TYPES = ["course", "outline", "module", "quiz", "exam"] as const;
export type AiJobType = (typeof AI_JOB_TYPES)[number];

export type AiJobStatus = "QUEUED" | "RUNNING" | "DONE" | "FAILED";

/** Tâche telle qu'exposée à l'entreprise : statut, progression, résultat ou erreur. */
export interface AiJobView {
  id: string;
  type: AiJobType;
  courseId: string | null;
  status: AiJobStatus;
  progress: number;
  total: number;
  stepLabel: string | null;
  result: unknown;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
}

export interface NewAiJob {
  tenantId: string;
  userId: string;
  courseId: string | null;
  type: AiJobType;
  total: number;
  input: unknown;
}

export interface AiJobUpdate {
  status?: AiJobStatus;
  progress?: number;
  stepLabel?: string | null;
  result?: unknown;
  errorCode?: string | null;
  errorMessage?: string | null;
  startedAt?: Date;
  finishedAt?: Date;
}

export interface AiJobRepositoryPort {
  create(job: NewAiJob): Promise<AiJobView>;
  /** La tâche doit appartenir à l'entreprise (null sinon : indiscernable d'une tâche inconnue). */
  findInTenant(jobId: string, tenantId: string): Promise<AiJobView | null>;
  /** Tâches récentes de la formation, les plus récentes d'abord. */
  listForCourse(courseId: string, tenantId: string, limit: number): Promise<AiJobView[]>;
  update(jobId: string, patch: AiJobUpdate): Promise<void>;
  /** Passe en échec les tâches restées en file ou en cours (arrêt du processus) ; renvoie leur nombre. */
  failUnfinished(errorCode: string, errorMessage: string): Promise<number>;
}

export const AI_JOB_REPOSITORY = Symbol("AI_JOB_REPOSITORY");

export const JOB_INTERRUPTED_CODE = "GENERATION_INTERROMPUE";

/** Code et message présentables d'une erreur de génération (erreurs métier conservées, le reste est masqué). */
export function describeJobError(error: unknown): { code: string; message: string } {
  if (error instanceof DomainError) {
    return { code: error.code, message: error.message };
  }
  return { code: "ERREUR_INTERNE", message: "La génération a échoué de façon inattendue." };
}

/** Une erreur de limite de débit annonce un délai d'attente ; renvoie ce délai en secondes, sinon null. */
export function retryAfterOf(error: unknown): number | null {
  const value = (error as { retryAfterSeconds?: unknown } | null)?.retryAfterSeconds;
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

/** Plan d'un module à générer dans une tâche « course ». */
export interface CourseJobModule {
  title: string;
  description?: string;
  lessons: { title: string }[];
}

export interface CourseJobInput {
  modules: CourseJobModule[];
  language?: string;
  withQuiz?: boolean;
  withResources?: boolean;
  /** Langues dans lesquelles traduire aussi le contenu généré (traduction IA, facturée à part). */
  translateTo?: string[];
}
