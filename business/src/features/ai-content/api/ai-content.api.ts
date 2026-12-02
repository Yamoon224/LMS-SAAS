import {
  aiExamResultSchema,
  aiModuleResultSchema,
  aiOutlineSchema,
  aiQuizResultSchema,
  aiStatusSchema,
} from "../schemas/ai-content.schema";
import type {
  AiExamResult,
  AiModulePlan,
  AiModuleResult,
  AiOutline,
  AiQuizResult,
  AiStatus,
} from "../schemas/ai-content.schema";

import { apiClient } from "@/lib/api-client";

const base = (courseId: string) => `/business/courses/${courseId}/ai-content`;

/** GET /status : le fournisseur IA est-il configuré ? */
export async function fetchAiStatus(courseId: string): Promise<AiStatus> {
  return aiStatusSchema.parse(await apiClient.get<unknown>(`${base(courseId)}/status`));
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
