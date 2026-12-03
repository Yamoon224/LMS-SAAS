import {
  aiCoverResultSchema,
  aiExamResultSchema,
  aiJobSchema,
  aiModuleResultSchema,
  aiOutlineSchema,
  aiQuizResultSchema,
  aiReviewResultSchema,
  aiReviewStatusSchema,
  aiStatusSchema,
} from "../schemas/ai-content.schema";
import type {
  AiExamResult,
  AiJob,
  AiModulePlan,
  AiModuleResult,
  AiOutline,
  AiQuizResult,
  AiReviewStatus,
  AiStatus,
} from "../schemas/ai-content.schema";

import { apiClient } from "@/lib/api-client";

const base = (courseId: string) => `/business/courses/${courseId}/ai-content`;

/** GET /status : le fournisseur IA est-il configuré ? */
export async function fetchAiStatus(courseId: string): Promise<AiStatus> {
  return aiStatusSchema.parse(await apiClient.get<unknown>(`${base(courseId)}/status`));
}

/** GET /business/ai-content/status : disponibilité, solde et tarifs hors contexte d'une formation (création). */
export async function fetchTenantAiStatus(): Promise<AiStatus> {
  return aiStatusSchema.parse(await apiClient.get<unknown>("/business/ai-content/status"));
}

export interface OutlineRequest {
  language?: string;
  modulesCount: number;
  lessonsPerModule: number;
  audience?: string;
  objectives?: string;
}

/** POST /outline : propose un plan (non enregistré). */
export async function requestOutline(courseId: string, body: OutlineRequest): Promise<AiOutline> {
  return aiOutlineSchema.parse(
    await apiClient.post<unknown, OutlineRequest>(`${base(courseId)}/outline`, body),
  );
}

export interface ModuleRequest {
  module: { title: string; description?: string; lessons: { title: string }[] };
  language?: string;
  withQuiz: boolean;
  withResources: boolean;
}

/** POST /modules : génère ET enregistre un module (leçons, quiz, ressources). */
export async function requestModule(
  courseId: string,
  body: ModuleRequest,
): Promise<AiModuleResult> {
  return aiModuleResultSchema.parse(
    await apiClient.post<unknown, ModuleRequest>(`${base(courseId)}/modules`, body),
  );
}

export interface ExamRequest {
  language?: string;
  questionsCount: number;
  mode: "append" | "replace";
}

/** POST /exam : génère des questions pour l'examen final (ajout ou remplacement). */
export async function requestExam(courseId: string, body: ExamRequest): Promise<AiExamResult> {
  return aiExamResultSchema.parse(
    await apiClient.post<unknown, ExamRequest>(`${base(courseId)}/exam`, body),
  );
}

export function toModuleRequest(
  plan: AiModulePlan,
  opts: { language?: string; withQuiz: boolean; withResources: boolean },
): ModuleRequest {
  return {
    module: {
      title: plan.title,
      ...(plan.description ? { description: plan.description } : {}),
      lessons: plan.lessons.map((lesson) => ({ title: lesson.title })),
    },
    ...(opts.language ? { language: opts.language } : {}),
    withQuiz: opts.withQuiz,
    withResources: opts.withResources,
  };
}

export interface QuizRequest {
  language?: string;
  questionsCount: number;
  mode: "append" | "replace";
}

/** POST /modules/:moduleId/ai-content/quiz : génère des questions pour le quiz du module. */
export async function requestQuiz(moduleId: string, body: QuizRequest): Promise<AiQuizResult> {
  return aiQuizResultSchema.parse(
    await apiClient.post<unknown, QuizRequest>(
      `/business/modules/${moduleId}/ai-content/quiz`,
      body,
    ),
  );
}

export interface CourseJobRequest {
  modules: ModuleRequest["module"][];
  language?: string;
  withQuiz: boolean;
  withResources: boolean;
}

/** POST /jobs/course : génère en arrière-plan tous les modules d'un plan (réponse 202 avec la tâche). */
export async function submitCourseJob(courseId: string, body: CourseJobRequest): Promise<AiJob> {
  return aiJobSchema.parse(
    await apiClient.post<unknown, CourseJobRequest>(`${base(courseId)}/jobs/course`, body),
  );
}

/** POST /jobs/exam : génère l'examen final en arrière-plan. */
export async function submitExamJob(courseId: string, body: ExamRequest): Promise<AiJob> {
  return aiJobSchema.parse(
    await apiClient.post<unknown, ExamRequest>(`${base(courseId)}/jobs/exam`, body),
  );
}

/** GET /jobs/:jobId : statut, progression, résultat ou erreur. */
export async function fetchAiJob(courseId: string, jobId: string): Promise<AiJob> {
  return aiJobSchema.parse(await apiClient.get<unknown>(`${base(courseId)}/jobs/${jobId}`));
}

/** GET /jobs : dernières tâches de la formation (pour reprendre le suivi après un rechargement de page). */
export async function fetchAiJobs(courseId: string): Promise<AiJob[]> {
  return aiJobSchema.array().parse(await apiClient.get<unknown[]>(`${base(courseId)}/jobs`));
}

/** GET /review : modules et examen générés par IA qui attendent une relecture. */
export async function fetchAiReview(courseId: string): Promise<AiReviewStatus> {
  return aiReviewStatusSchema.parse(await apiClient.get<unknown>(`${base(courseId)}/review`));
}

/** POST /review : marque comme relu (tout, un module ou l'examen). */
export async function markAiReviewed(
  courseId: string,
  scope: { moduleId?: string; exam?: boolean },
): Promise<AiReviewStatus> {
  return aiReviewResultSchema.parse(
    await apiClient.post<unknown, typeof scope>(`${base(courseId)}/review`, scope),
  ).status;
}

export interface CoverRequest {
  title: string;
  subtitle?: string;
  category?: string;
}

/** POST /business/ai-content/cover : génère une image de couverture et renvoie son adresse. */
export async function requestCover(body: CoverRequest): Promise<string> {
  return aiCoverResultSchema.parse(
    await apiClient.post<unknown, CoverRequest>("/business/ai-content/cover", body),
  ).url;
}
