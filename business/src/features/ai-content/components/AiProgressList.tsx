"use client";

import { AlertCircle, CheckCircle2, Circle, RotateCw } from "lucide-react";

import type { GenerationStep } from "../lib/generation-queue";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const STATUS_LABELS = {
  pending: "En attente",
  running: "Génération en cours…",
  done: "Terminé",
  error: "Erreur",
} as const;

function StepIcon({ status }: { status: GenerationStep["status"] }) {
  if (status === "running") return <Spinner />;
  if (status === "done")
    return <CheckCircle2 className="text-success h-4 w-4" aria-hidden="true" />;
  if (status === "error") return <AlertCircle className="text-danger h-4 w-4" aria-hidden="true" />;
  return <Circle className="text-muted-foreground h-4 w-4" aria-hidden="true" />;
}

/** Étape 3 : progression de la génération, un module à la fois puis l'examen. */
export function AiProgressList({
  steps,
  labels,
  busy,
  onRetry,
}: {
  steps: GenerationStep[];
  labels: Record<string, string>;
  busy: boolean;
  onRetry: () => void;
}) {
  return (
    <ul className="flex flex-col gap-2" aria-live="polite">
      {steps.map((step) => (
        <li
          key={step.id}
          className="border-border flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 text-sm"
        >
          <StepIcon status={step.status} />
          <span className="min-w-0 flex-1 truncate font-medium">{labels[step.id] ?? step.id}</span>
          <span className="text-muted-foreground text-xs">{STATUS_LABELS[step.status]}</span>
          {step.status === "error" && (
            <>
              <p className="text-danger w-full text-xs" role="alert">
                {step.error}
              </p>
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={onRetry}>
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Réessayer
              </Button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
