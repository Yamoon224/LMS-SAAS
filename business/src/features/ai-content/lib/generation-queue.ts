export type StepStatus = "pending" | "running" | "done" | "error";

export interface GenerationStep {
  /** Identifiant stable : `module-<index>` ou `exam`. */
  id: string;
  status: StepStatus;
  error?: string;
}

export function buildSteps(modulesCount: number, withExam: boolean): GenerationStep[] {
  const steps: GenerationStep[] = Array.from({ length: modulesCount }, (_, i) => ({
    id: `module-${i}`,
    status: "pending" as const,
  }));
  if (withExam) steps.push({ id: "exam", status: "pending" });
  return steps;
}

function setStep(
  steps: GenerationStep[],
  id: string,
  patch: Partial<GenerationStep>,
): GenerationStep[] {
  return steps.map((step) => (step.id === id ? { ...step, ...patch } : step));
}

/** Étapes à (re)lancer : tout ce qui n'est pas terminé, dans l'ordre. L'examen ne passe qu'après les modules. */
export function pendingStepIds(steps: GenerationStep[]): string[] {
  return steps.filter((step) => step.status !== "done").map((step) => step.id);
}

/**
 * Exécute les étapes restantes SÉQUENTIELLEMENT. S'arrête à la première erreur : les étapes suivantes restent
 * « en attente », ce qui permet de reprendre sans refaire ce qui est fini (un module déjà généré n'est jamais
 * regénéré, donc jamais dupliqué). `onChange` reçoit chaque nouvel état.
 */
export async function runSteps(
  initial: GenerationStep[],
  execute: (id: string) => Promise<void>,
  onChange: (steps: GenerationStep[]) => void,
  shouldStop: () => boolean = () => false,
): Promise<GenerationStep[]> {
  let steps = initial.map((step) =>
    step.status === "error" ? { id: step.id, status: "pending" as const } : step,
  );
  onChange(steps);
  for (const id of pendingStepIds(steps)) {
    if (shouldStop()) break;
    steps = setStep(steps, id, { status: "running", error: undefined });
    onChange(steps);
    try {
      await execute(id);
      steps = setStep(steps, id, { status: "done" });
      onChange(steps);
    } catch (error) {
      steps = setStep(steps, id, {
        status: "error",
        error: error instanceof Error ? error.message : "Échec de la génération.",
      });
      onChange(steps);
      break;
    }
  }
  return steps;
}

export function isFinished(steps: GenerationStep[]): boolean {
  return steps.length > 0 && steps.every((step) => step.status === "done");
}
