import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";

import { fetchAiJob, submitCourseJob, submitExamJob, toModuleRequest } from "../api/ai-content.api";
import { aiErrorMessage } from "../lib/ai-errors";
import { courseSteps, createdModulesCount, jobErrorMessage, pollJob } from "../lib/ai-jobs";
import { isFinished } from "../lib/generation-queue";
import { normalizePlan } from "../lib/plan-edit";
import { DEFAULT_AI_OPTIONS } from "../schemas/ai-content.schema";
import type {
  AiGenerationOptions,
  AiJob,
  AiModulePlan,
  AiOutline,
} from "../schemas/ai-content.schema";

import { invalidateAiReview, invalidateAiStatus, useAiOutline } from "./useAiContent";

import type { CourseDetail } from "@/features/courses/schemas/course.schema";
import { ApiError } from "@/lib/api-client";

interface ExamState {
  status: "pending" | "running" | "done" | "error";
  error?: string;
}

/** Tâche factice d'échec : une erreur de soumission s'affiche comme une erreur d'étape. */
function failedJob(error: unknown): AiJob {
  return {
    id: "local",
    type: "course",
    status: "FAILED",
    progress: 0,
    total: 1,
    stepLabel: null,
    result: null,
    errorCode: error instanceof ApiError ? (error.code ?? null) : null,
    errorMessage: aiErrorMessage(error),
  };
}

/**
 * État et actions du parcours de génération IA : options, plan proposé (modifiable), puis génération en arrière-plan
 * (une tâche serveur pour tous les modules, suivie par interrogation, puis une tâche pour l'examen). Fermer la page
 * n'interrompt pas la génération. Les requêtes de contenu sont invalidées à la fin de chaque passage.
 */
export function useAiGeneration(course: Pick<CourseDetail, "id" | "sourceLocale">) {
  const queryClient = useQueryClient();
  const outlineMutation = useAiOutline(course.id);
  const [options, setOptions] = useState<AiGenerationOptions>(DEFAULT_AI_OPTIONS);
  const [outline, setOutline] = useState<AiOutline | null>(null);
  const [plan, setPlan] = useState<AiModulePlan[]>([]);
  const [started, setStarted] = useState(false);
  const [doneBefore, setDoneBefore] = useState(0);
  const [courseJob, setCourseJob] = useState<AiJob | null>(null);
  const [exam, setExam] = useState<ExamState | null>(null);
  const [running, setRunning] = useState(false);
  const planRef = useRef<AiModulePlan[]>([]);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const steps = useMemo(
    () =>
      started
        ? courseSteps({
            modulesCount: planRef.current.length,
            doneBefore,
            job: courseJob,
            exam,
          })
        : [],
    [started, doneBefore, courseJob, exam],
  );

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: ["courses", course.id] });
    void queryClient.invalidateQueries({ queryKey: ["modules"] });
    void invalidateAiStatus(queryClient);
    void invalidateAiReview(queryClient);
  }

  async function runExam() {
    setExam({ status: "running" });
    try {
      const job = await submitExamJob(course.id, {
        language: course.sourceLocale,
        questionsCount: options.examQuestionsCount,
        mode: "append",
      });
      const final = await pollJob(() => fetchAiJob(course.id, job.id), {
        shouldStop: () => !mounted.current,
      });
      if (!final || !mounted.current) return;
      setExam(
        final.status === "DONE"
          ? { status: "done" }
          : { status: "error", error: jobErrorMessage(final) },
      );
    } catch (error) {
      if (mounted.current) setExam({ status: "error", error: aiErrorMessage(error) });
    }
  }

  async function run(fromModule: number) {
    setRunning(true);
    setStarted(true);
    setDoneBefore(fromModule);
    setCourseJob(null);
    setExam(options.withExam ? { status: "pending" } : null);
    try {
      const remaining = planRef.current.slice(fromModule);
      if (remaining.length > 0) {
        const job = await submitCourseJob(course.id, {
          modules: remaining.map(
            (module) =>
              toModuleRequest(module, {
                language: course.sourceLocale,
                withQuiz: options.withQuiz,
                withResources: options.withResources,
              }).module,
          ),
          language: course.sourceLocale,
          withQuiz: options.withQuiz,
          withResources: options.withResources,
        });
        setCourseJob(job);
        const final = await pollJob(() => fetchAiJob(course.id, job.id), {
          shouldStop: () => !mounted.current,
          onUpdate: (update) => mounted.current && setCourseJob(update),
        });
        if (!final || !mounted.current) return;
        if (final.status === "FAILED") return;
      }
      if (options.withExam) await runExam();
    } catch (error) {
      if (mounted.current) setCourseJob(failedJob(error));
    } finally {
      refresh();
      if (mounted.current) setRunning(false);
    }
  }

  function proposePlan() {
    setStarted(false);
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
    void run(0);
  }

  /** Reprend à la première étape non terminée : un module déjà créé n'est jamais regénéré (donc jamais dupliqué). */
  function retry() {
    const done = doneBefore + (courseJob ? createdModulesCount(courseJob) : 0);
    if (done < planRef.current.length) {
      void run(done);
      return;
    }
    setRunning(true);
    void runExam().finally(() => {
      refresh();
      if (mounted.current) setRunning(false);
    });
  }

  function reset() {
    if (isFinished(steps)) setOutline(null);
    setStarted(false);
    setCourseJob(null);
    setExam(null);
    setDoneBefore(0);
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
    retry,
    reset,
    stepLabels: Object.fromEntries([
      ...planRef.current.map((module, i) => [`module-${i}`, `Module ${i + 1} : ${module.title}`]),
      ["exam", "Examen final"],
    ]) as Record<string, string>,
    /** Libellé de l'étape en cours côté serveur (ex. « Module 2 sur 3 : … »). */
    currentStepLabel: courseJob?.status === "RUNNING" ? courseJob.stepLabel : null,
  };
}
