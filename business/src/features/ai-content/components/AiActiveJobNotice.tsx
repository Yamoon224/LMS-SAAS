"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { useAiJobs, invalidateAiReview, invalidateAiStatus } from "../hooks/useAiContent";
import { isFinalJob, jobPercent, jobProgressLabel } from "../lib/ai-jobs";

import { Spinner } from "@/components/ui/spinner";

const TYPE_LABELS: Record<string, string> = {
  course: "Génération des modules",
  module: "Génération d'un module",
  exam: "Génération de l'examen final",
  quiz: "Génération d'un quiz",
  outline: "Proposition de plan",
};

/**
 * Suivi d'une génération lancée avant le chargement de la page (ou depuis un autre onglet) : la tâche tourne côté
 * serveur, on affiche sa progression et on rafraîchit le contenu quand elle se termine.
 */
export function AiActiveJobNotice({ courseId }: { courseId: string }) {
  const queryClient = useQueryClient();
  const jobs = useAiJobs(courseId);
  const active = jobs.data?.find((job) => !isFinalJob(job));
  const wasActive = useRef(false);

  useEffect(() => {
    if (active) {
      wasActive.current = true;
    } else if (wasActive.current) {
      wasActive.current = false;
      void queryClient.invalidateQueries({ queryKey: ["courses", courseId] });
      void queryClient.invalidateQueries({ queryKey: ["modules"] });
      void invalidateAiStatus(queryClient);
      void invalidateAiReview(queryClient);
    }
  }, [active, courseId, queryClient]);

  if (active) {
    return (
      <div
        className="border-border bg-accent/40 flex flex-col gap-2 rounded-md border p-3 text-sm"
        role="status"
      >
        <p className="flex items-center gap-2 font-medium">
          <Spinner />
          {TYPE_LABELS[active.type] ?? "Génération"} en cours
        </p>
        <div className="bg-border h-2 w-full overflow-hidden rounded-full">
          <div
            className="bg-brand h-full transition-all"
            style={{ width: `${jobPercent(active)}%` }}
            aria-hidden="true"
          />
        </div>
        <p className="text-muted-foreground text-xs">
          {jobProgressLabel(active)}. Vous pouvez quitter cette page : la génération continue sur le
          serveur.
        </p>
      </div>
    );
  }

  return null;
}
