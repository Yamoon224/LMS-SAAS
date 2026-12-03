"use client";

import { ClipboardCheck } from "lucide-react";

import { useAiReview, useMarkAiReviewed } from "../hooks/useAiContent";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/**
 * Brouillon IA : contenu généré qui doit être relu avant publication. Le serveur refuse de publier la formation
 * tant que cette liste n'est pas vide ; chaque élément se valide séparément, ou tout d'un coup.
 */
export function AiReviewBanner({ courseId }: { courseId: string }) {
  const review = useAiReview(courseId);
  const mark = useMarkAiReviewed(courseId);
  const status = review.data;
  if (!status || status.pendingCount === 0) return null;

  return (
    <section
      className="border-warning/30 bg-warning/10 flex flex-col gap-3 rounded-lg border p-4"
      aria-label="Contenu généré par IA à relire"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="warning">Brouillon IA</Badge>
        <h3 className="text-sm font-semibold">
          {status.pendingCount} élément{status.pendingCount > 1 ? "s" : ""} généré
          {status.pendingCount > 1 ? "s" : ""} par l&apos;IA à relire
        </h3>
        <Button
          type="button"
          size="sm"
          className="ml-auto"
          disabled={mark.isPending}
          onClick={() => mark.mutate({})}
        >
          {mark.isPending ? <Spinner /> : <ClipboardCheck className="h-4 w-4" aria-hidden="true" />}
          Tout marquer comme relu
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        Relisez et corrigez les modules, leçons, quiz et examen produits par l&apos;IA. La formation
        ne peut pas être publiée tant que ce contenu n&apos;est pas marqué comme relu.
      </p>
      <ul className="flex flex-col gap-2">
        {status.modules.map((entry) => (
          <li
            key={entry.moduleId}
            className="bg-surface border-border flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
          >
            <span className="min-w-0 truncate">Module : {entry.title}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={mark.isPending}
              onClick={() => mark.mutate({ moduleId: entry.moduleId })}
            >
              Marquer comme relu
            </Button>
          </li>
        ))}
        {status.exam && (
          <li className="bg-surface border-border flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
            <span>Examen final</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={mark.isPending}
              onClick={() => mark.mutate({ exam: true })}
            >
              Marquer comme relu
            </Button>
          </li>
        )}
      </ul>
    </section>
  );
}
