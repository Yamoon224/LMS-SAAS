import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { requestExam, requestModule, toModuleRequest } from "../api/ai-content.api";
import { aiErrorMessage } from "../lib/ai-errors";
import { buildSteps, isFinished, runSteps } from "../lib/generation-queue";
import type { GenerationStep } from "../lib/generation-queue";
import { normalizePlan } from "../lib/plan-edit";
import { DEFAULT_AI_OPTIONS } from "../schemas/ai-content.schema";
import type { AiGenerationOptions, AiModulePlan, AiOutline } from "../schemas/ai-content.schema";

import { useAiOutline } from "./useAiContent";

import type { CourseDetail } from "@/features/courses/schemas/course.schema";

/**
 * État et actions du parcours de génération IA : options, plan proposé (modifiable), puis génération
 * séquentielle avec reprise sur erreur. Les requêtes de contenu sont invalidées à la fin de chaque passage.
 */
export function useAiGeneration(course: Pick<CourseDetail, "id" | "sourceLocale">) {
  const queryClient = useQueryClient();
  const outlineMutation = useAiOutline(course.id);
  const [options, setOptions] = useState<AiGenerationOptions>(DEFAULT_AI_OPTIONS);
  const [outline, setOutline] = useState<AiOutline | null>(null);
  const [plan, setPlan] = useState<AiModulePlan[]>([]);
  const [steps, setSteps] = useState<GenerationStep[]>([]);
  const [running, setRunning] = useState(false);
  const planRef = useRef<AiModulePlan[]>([]);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function execute(id: string) {
    if (id === "exam") {
      await requestExam(course.id, {
        language: course.sourceLocale,
        questionsCount: options.examQuestionsCount,
        mode: "append",
      });
      return;
    }
    const module = planRef.current[Number(id.replace("module-", ""))];
    if (!module) throw new Error("Module introuvable dans le plan.");
    await requestModule(
      course.id,
      toModuleRequest(module, {
        language: course.sourceLocale,
        withQuiz: options.withQuiz,
        withResources: options.withResources,
      }),
    );
  }

  async function run(initial: GenerationStep[]) {
    setRunning(true);
    await runSteps(
      initial,
      async (id) => {
        try {
          await execute(id);
        } catch (error) {
          throw new Error(aiErrorMessage(error));
        }
      },
      (next) => mounted.current && setSteps(next),
      () => !mounted.current,
    );
    void queryClient.invalidateQueries({ queryKey: ["courses", course.id] });
    void queryClient.invalidateQueries({ queryKey: ["modules"] });
    if (mounted.current) setRunning(false);
  }

  function proposePlan() {
    setSteps([]);
    outlineMutation.mutate(
      {
        language: course.sourceLocale,
        modulesCount: options.modulesCount,
        lessonsPerModule: options.lessonsPerModule,
        ...(options.audience.trim() ? { audience: options.audience.trim() } : {}),
        ...(options.objectives.trim() ? { objectives: options.objectives.trim() } : {}),
      },
      {
        onSuccess: (data) => {
          setOutline(data);
          setPlan(data.modules);
        },
      },
    );
  }

  function startGeneration() {
    const cleaned = normalizePlan(plan);
    if (cleaned.length === 0) return;
    planRef.current = cleaned;
    setPlan(cleaned);
    void run(buildSteps(cleaned.length, options.withExam));
  }

  function reset() {
    if (isFinished(steps)) setOutline(null);
    setSteps([]);
  }

  return {
    options,
    setOptions,
    outline,
    plan,
    setPlan,
    steps,
    running,
    outlineMutation,
    proposePlan,
    startGeneration,
    retry: () => void run(steps),
    reset,
    stepLabels: Object.fromEntries([
      ...planRef.current.map((module, i) => [`module-${i}`, `Module ${i + 1} : ${module.title}`]),
      ["exam", "Examen final"],
    ]) as Record<string, string>,
  };
}
