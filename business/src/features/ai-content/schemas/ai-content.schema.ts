import { z } from "zod";

export const aiStatusSchema = z.object({ available: z.boolean() });
export type AiStatus = z.infer<typeof aiStatusSchema>;

export const aiLevelSchema = z.enum(["beginner", "intermediate", "advanced"]);
export type AiLevel = z.infer<typeof aiLevelSchema>;

export const AI_LEVEL_LABELS: Record<AiLevel, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  advanced: "Avancé",
};

const text = z
  .string()
  .nullish()
  .transform((value) => value ?? "");

export const aiLessonPlanSchema = z.object({ title: z.string() });
export const aiModulePlanSchema = z.object({
  title: z.string(),
  description: text,
  lessons: z.array(aiLessonPlanSchema),
});
export type AiModulePlan = z.infer<typeof aiModulePlanSchema>;

export const aiOutlineSchema = z.object({
  subtitle: text,
  description: text,
  category: text,
  level: aiLevelSchema,
  estimatedDurationMinutes: z.number().int().positive(),
  modules: z.array(aiModulePlanSchema),
});
export type AiOutline = z.infer<typeof aiOutlineSchema>;

export const aiModuleResultSchema = z.object({
  moduleId: z.string(),
  lessons: z.number(),
  questions: z.number(),
});
export type AiModuleResult = z.infer<typeof aiModuleResultSchema>;

export const aiExamResultSchema = z.object({ examId: z.string(), questions: z.number() });
export type AiExamResult = z.infer<typeof aiExamResultSchema>;

/** Options de génération saisies par l'utilisateur (le backend borne les mêmes valeurs). */
export interface AiGenerationOptions {
  modulesCount: number;
  lessonsPerModule: number;
  audience: string;
  objectives: string;
  withQuiz: boolean;
  withResources: boolean;
  withExam: boolean;
  examQuestionsCount: number;
}

export const DEFAULT_AI_OPTIONS: AiGenerationOptions = {
  modulesCount: 3,
  lessonsPerModule: 3,
  audience: "",
  objectives: "",
  withQuiz: true,
  withResources: true,
  withExam: true,
  examQuestionsCount: 9,
};

export const aiQuizResultSchema = z.object({ quizId: z.string(), questions: z.number() });
export type AiQuizResult = z.infer<typeof aiQuizResultSchema>;
