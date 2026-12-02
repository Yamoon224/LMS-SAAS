"use client";

import { Sparkles } from "lucide-react";

import type { AiGenerationOptions } from "../schemas/ai-content.schema";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

function NumberField({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} required>
        {label}
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(clamp(event.target.valueAsNumber, min, max))}
      />
      <span className="text-muted-foreground text-xs">
        De {min} à {max}
      </span>
    </div>
  );
}

function CheckField({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
      <Checkbox id={id} checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

/** Étape 1 : options de génération puis demande d'un plan. */
export function AiOptionsForm({
  options,
  onChange,
  onSubmit,
  isPending,
  hasModules,
}: {
  options: AiGenerationOptions;
  onChange: (options: AiGenerationOptions) => void;
  onSubmit: () => void;
  isPending: boolean;
  hasModules: boolean;
}) {
  const set = <K extends keyof AiGenerationOptions>(key: K, value: AiGenerationOptions[K]) =>
    onChange({ ...options, [key]: value });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberField
          id="ai-modules"
          label="Nombre de modules"
          value={options.modulesCount}
          min={2}
          max={6}
          onChange={(v) => set("modulesCount", v)}
        />
        <NumberField
          id="ai-lessons"
          label="Leçons par module"
          value={options.lessonsPerModule}
          min={2}
          max={5}
          onChange={(v) => set("lessonsPerModule", v)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ai-audience">Public cible (facultatif)</Label>
        <Input
          id="ai-audience"
          maxLength={300}
          placeholder="Ex. nouveaux managers de PME"
          value={options.audience}
          onChange={(event) => set("audience", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ai-objectives">Objectifs pédagogiques (facultatif)</Label>
        <Textarea
          id="ai-objectives"
          rows={3}
          maxLength={500}
          placeholder="Ce que l'apprenant saura faire à la fin de la formation"
          value={options.objectives}
          onChange={(event) => set("objectives", event.target.value)}
        />
      </div>
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-sm font-medium">Contenu à générer</legend>
        <CheckField
          id="ai-quiz"
          label="Un quiz par module"
          checked={options.withQuiz}
          onChange={(v) => set("withQuiz", v)}
        />
        <CheckField
          id="ai-resources"
          label="Ressources de la formation (lectures, liens, fiches de synthèse)"
          checked={options.withResources}
          onChange={(v) => set("withResources", v)}
        />
        <CheckField
          id="ai-exam"
          label="Un examen final"
          checked={options.withExam}
          onChange={(v) => set("withExam", v)}
        />
      </fieldset>
      {options.withExam && (
        <div className="max-w-xs">
          <NumberField
            id="ai-exam-count"
            label="Questions de l'examen"
            value={options.examQuestionsCount}
            min={6}
            max={20}
            onChange={(v) => set("examQuestionsCount", v)}
          />
        </div>
      )}
      {hasModules && (
        <p className="text-muted-foreground text-xs">
          Cette formation contient déjà des modules : la génération en ajoutera de nouveaux, sans
          rien supprimer.
        </p>
      )}
      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? <Spinner /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          {isPending ? "Création du plan en cours…" : "Proposer un plan"}
        </Button>
      </div>
    </form>
  );
}
