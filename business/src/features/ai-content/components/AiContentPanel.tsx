"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";

import { useAiStatus } from "../hooks/useAiContent";
import { useAiGeneration } from "../hooks/useAiGeneration";
import { aiErrorMessage } from "../lib/ai-errors";
import { isFinished } from "../lib/generation-queue";
import { normalizePlan } from "../lib/plan-edit";
import { AI_LEVEL_LABELS } from "../schemas/ai-content.schema";
import type { AiOutline } from "../schemas/ai-content.schema";

import { AiActiveJobNotice } from "./AiActiveJobNotice";
import { AiCostLine } from "./AiCostLine";
import { AiOptionsForm } from "./AiOptionsForm";
import { AiPlanEditor } from "./AiPlanEditor";
import { AiProgressList } from "./AiProgressList";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUpdateCourse } from "@/features/courses/hooks/useUpdateCourse";
import type { CourseDetail } from "@/features/courses/schemas/course.schema";
import { useModules } from "@/features/modules/hooks/useModules";

function Notice({ tone, children }: { tone: "info" | "warning"; children: React.ReactNode }) {
  const cls =
    tone === "warning"
      ? "border-warning/30 bg-warning/10 text-warning"
      : "border-border bg-accent/40 text-muted-foreground";
  return (
    <p
      className={`rounded-md border p-3 text-sm ${cls}`}
      role={tone === "warning" ? "status" : undefined}
    >
      {children}
    </p>
  );
}

function OutlineSuggestions({ outline, courseId }: { outline: AiOutline; courseId: string }) {
  const update = useUpdateCourse(courseId);
  const rows: [string, string][] = [
    ["Sous-titre", outline.subtitle],
    ["Description", outline.description],
    ["Catégorie", outline.category],
    ["Niveau", AI_LEVEL_LABELS[outline.level]],
    ["Durée estimée", `${outline.estimatedDurationMinutes} min`],
  ];
  return (
    <div className="border-border flex flex-col gap-3 rounded-md border p-3">
      <h4 className="text-sm font-semibold">Suggestions pour la fiche de la formation</h4>
      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-[9rem_1fr]">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      <div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={update.isPending}
          onClick={() =>
            update.mutate({
              subtitle: outline.subtitle.slice(0, 300),
              description: outline.description,
              category: outline.category.slice(0, 100),
              level: outline.level,
              estimatedDurationMinutes: outline.estimatedDurationMinutes,
            })
          }
        >
          Appliquer ces informations à la formation
        </Button>
      </div>
    </div>
  );
}

function GenerationFlow({ course }: { course: CourseDetail }) {
  const modules = useModules(course.id);
  const gen = useAiGeneration(course);
  const status = useAiStatus(course.id);
  const finished = isFinished(gen.steps);

  return (
    <div className="flex flex-col gap-4">
      <Notice tone="info">
        La génération ajoute des modules à la formation sans rien supprimer. Le contenu produit par
        l&apos;IA doit être relu et corrigé avant publication.
      </Notice>
      {gen.steps.length === 0 && <AiActiveJobNotice courseId={course.id} />}
      {gen.steps.length === 0 && !gen.outline && (
        <AiCostLine status={status.data} kind="outline" label="Proposition de plan" />
      )}
      {gen.outline && gen.steps.length === 0 && (
        <AiCostLine status={status.data} kind="module" label="Génération de chaque module" />
      )}
      {gen.steps.length === 0 && (
        <AiOptionsForm
          options={gen.options}
          onChange={gen.setOptions}
          onSubmit={gen.proposePlan}
          isPending={gen.outlineMutation.isPending}
          hasModules={(modules.data?.length ?? 0) > 0}
        />
      )}
      {gen.outlineMutation.isError && (
        <p className="text-danger text-sm" role="alert">
          {aiErrorMessage(gen.outlineMutation.error)}
        </p>
      )}
      {gen.outline && gen.steps.length === 0 && (
        <>
          <OutlineSuggestions outline={gen.outline} courseId={course.id} />
          <h4 className="text-sm font-semibold">Plan proposé (modifiable)</h4>
          <AiPlanEditor plan={gen.plan} onChange={gen.setPlan} disabled={gen.running} />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              disabled={gen.running || normalizePlan(gen.plan).length === 0}
              onClick={gen.startGeneration}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Générer le contenu
            </Button>
            <span className="text-muted-foreground text-xs">
              Chaque module prend 30 à 60 secondes. La génération continue sur le serveur même si
              vous quittez la page.
            </span>
          </div>
        </>
      )}
      {gen.steps.length > 0 && (
        <>
          <AiProgressList
            steps={gen.steps}
            labels={gen.stepLabels}
            busy={gen.running}
            onRetry={gen.retry}
          />
          {finished && (
            <Notice tone="info">
              Génération terminée. Le contenu est marqué « Brouillon IA » : relisez-le (modules,
              leçons, quiz, examen final, fiches PDF) puis marquez-le comme relu avant de publier.
              Pour proposer la formation dans d&apos;autres langues, utilisez{" "}
              <Link href="/ai-translation" className="text-brand underline">
                Traduction IA
              </Link>{" "}
              (leçons et fiche de la formation ; les questions des quiz restent dans la langue
              source).
            </Notice>
          )}
          {!gen.running && (
            <div>
              <Button type="button" variant="outline" size="sm" onClick={gen.reset}>
                {finished ? "Nouvelle génération" : "Annuler et revenir au plan"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Génération du contenu d'une formation par l'IA (titre, plan, modules, quiz, ressources, examen). Ne supprime
 * jamais rien : elle ajoute des modules à la formation (y compris une formation déjà publiée).
 */
export function AiContentPanel({ course }: { course: CourseDetail }) {
  const status = useAiStatus(course.id);

  let body: React.ReactNode;
  if (status.isLoading) {
    body = <Skeleton className="h-10 w-full" />;
  } else if (status.isError || !status.data?.available) {
    body = (
      <Notice tone="warning">
        L&apos;IA n&apos;est pas configurée : demandez à l&apos;administrateur de renseigner la clé
        dans Intégrations.
      </Notice>
    );
  } else {
    body = <GenerationFlow course={course} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-brand h-4 w-4" aria-hidden="true" />
          Générer avec l&apos;IA
        </CardTitle>
        <CardDescription>
          À partir du titre « {course.title} », l&apos;IA propose un plan puis rédige les modules,
          leçons, quiz, ressources et l&apos;examen final.
        </CardDescription>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}
