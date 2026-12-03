"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";

import { examQueryKey, quizQueryKey, useExam, useQuiz } from "../hooks/useAssessment";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { AiCostLine } from "@/features/ai-content/components/AiCostLine";
import {
  useAiStatus,
  useGenerateExam,
  useGenerateQuiz,
} from "@/features/ai-content/hooks/useAiContent";
import { estimateCost } from "@/features/ai-content/lib/ai-cost";
import { aiErrorMessage } from "@/features/ai-content/lib/ai-errors";
import {
  QUESTION_COUNT_LIMITS,
  canSubmitGeneration,
  clampQuestionCount,
  generationSuccessMessage,
  languageOptions,
  replacesExisting,
} from "@/features/ai-content/lib/question-generation";
import type {
  QuestionGenerationKind,
  QuestionGenerationMode,
} from "@/features/ai-content/lib/question-generation";
import { useCourse } from "@/features/courses/hooks/useCourse";

interface Props {
  kind: QuestionGenerationKind;
  courseId: string;
  /** Requis pour le quiz d'un module. */
  moduleId?: string;
}

const COPY = {
  quiz: {
    trigger: "Générer des questions avec l'IA",
    description: "L'IA rédige des questions à partir du contenu des leçons de ce module.",
  },
  exam: {
    trigger: "Générer l'examen avec l'IA",
    description:
      "L'IA rédige les questions à partir de l'ensemble des modules et leçons de la formation.",
  },
} as const;

const MODE_OPTIONS = [
  ["append", "Ajouter aux questions existantes"],
  ["replace", "Remplacer toutes les questions"],
] as const;

interface ExistingQuestionsProps {
  kind: QuestionGenerationKind;
  existing: number;
  mode: QuestionGenerationMode;
  pending: boolean;
  /** `null` : rien à confirmer (ajout) ; sinon état de la case de confirmation du remplacement. */
  confirmed: boolean | null;
  onModeChange: (mode: QuestionGenerationMode) => void;
  onConfirmChange: (confirmed: boolean) => void;
}

/** Choix ajout/remplacement (quiz) ou avertissement (examen), puis confirmation explicite d'un remplacement. */
function ExistingQuestions({
  kind,
  existing,
  mode,
  pending,
  confirmed,
  onModeChange,
  onConfirmChange,
}: ExistingQuestionsProps) {
  const count = existing > 0 ? ` (${existing})` : "";
  return (
    <>
      <fieldset className="flex flex-col gap-1" disabled={pending}>
        <legend className="mb-1 text-sm font-medium">Questions existantes{count}</legend>
        {MODE_OPTIONS.map(([value, label]) => (
          <label key={value} className="flex min-h-[44px] items-center gap-2 text-sm">
            <input
              type="radio"
              name={`ai-${kind}-mode`}
              value={value}
              checked={mode === value}
              onChange={() => onModeChange(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>

      {confirmed !== null && (
        <div className="flex items-start gap-2 text-sm">
          <Checkbox
            id={`ai-${kind}-confirm`}
            checked={confirmed}
            onChange={(event) => onConfirmChange(event.target.checked)}
            disabled={pending}
          />
          <Label htmlFor={`ai-${kind}-confirm`} className="font-normal leading-snug" required>
            Je confirme le remplacement des questions existantes
          </Label>
        </div>
      )}
    </>
  );
}

/** Chargement (30 à 60 s) ou erreur de la génération. */
function GenerationFeedback({ pending, error }: { pending: boolean; error: unknown }) {
  return (
    <>
      {pending && (
        <p role="status" className="text-muted-foreground flex items-center gap-2 text-sm">
          <Spinner /> Génération en cours, cela peut prendre 30 à 60 secondes. Ne fermez pas cette
          fenêtre.
        </p>
      )}
      {error !== null && (
        <p
          role="alert"
          className="border-danger/30 bg-danger/5 text-danger rounded-md border p-3 text-sm"
        >
          {aiErrorMessage(error)}
        </p>
      )}
    </>
  );
}

/** Nombre de questions déjà présentes dans le quiz du module ou dans l'examen de la formation. */
function useExistingCount(
  kind: QuestionGenerationKind,
  courseId: string,
  moduleId: string | undefined,
): number {
  const quiz = useQuiz(kind === "quiz" ? (moduleId ?? "") : "");
  const exam = useExam(kind === "exam" ? courseId : "");
  const questions = kind === "quiz" ? quiz.data?.questions : exam.data?.questions;
  return questions?.length ?? 0;
}

/** Génération de questions par IA pour un quiz de module ou pour l'examen final (confirmation explicite avant tout remplacement). */
export function AiGenerateQuestionsDialog({ kind, courseId, moduleId }: Props) {
  const copy = COPY[kind];
  const limits = QUESTION_COUNT_LIMITS[kind];
  const status = useAiStatus(courseId);
  const course = useCourse(courseId);
  const existing = useExistingCount(kind, courseId, moduleId);
  const quizMutation = useGenerateQuiz(moduleId ?? "", quizQueryKey(moduleId ?? ""));
  const examMutation = useGenerateExam(courseId, examQueryKey(courseId));
  const mutation = kind === "quiz" ? quizMutation : examMutation;

  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(limits.initial);
  const [mode, setMode] = useState<QuestionGenerationMode>("append");
  const [language, setLanguage] = useState<string | undefined>(undefined);
  const [confirmed, setConfirmed] = useState(false);

  const sourceLocale = course.data?.sourceLocale;
  const selectedLanguage = language ?? sourceLocale ?? "fr";
  const unavailable = status.data?.available === false;
  const willReplace = replacesExisting(kind, mode);
  const pending = mutation.isPending;
  const affordable = estimateCost(status.data, kind)?.affordable ?? true;

  function handleOpenChange(next: boolean) {
    if (pending) return;
    setOpen(next);
    if (!next) {
      mutation.reset();
      setConfirmed(false);
    }
  }

  async function submit() {
    const body = { language: selectedLanguage, questionsCount: clampQuestionCount(kind, count) };
    try {
      const result =
        kind === "quiz"
          ? await quizMutation.mutateAsync({ ...body, mode })
          : await examMutation.mutateAsync({ ...body, mode });
      toast.success(generationSuccessMessage(result.questions));
      setOpen(false);
      setConfirmed(false);
    } catch {
      // Le message d'erreur est affiché dans le dialogue (mutation.error).
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <div className="flex flex-col items-start gap-1">
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={unavailable}
            aria-describedby={unavailable ? `ai-${kind}-unavailable` : undefined}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {copy.trigger}
          </Button>
        </DialogTrigger>
        {unavailable && (
          <p id={`ai-${kind}-unavailable`} className="text-muted-foreground max-w-xs text-xs">
            L&apos;IA n&apos;est pas configurée : demandez à l&apos;administrateur de renseigner la
            clé dans Intégrations.
          </p>
        )}
      </div>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{copy.trigger}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>

        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (canSubmitGeneration(kind, mode, confirmed) && !pending) void submit();
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`ai-${kind}-count`} required>
                Nombre de questions
              </Label>
              <Input
                id={`ai-${kind}-count`}
                type="number"
                inputMode="numeric"
                min={limits.min}
                max={limits.max}
                value={count}
                disabled={pending}
                onChange={(event) => setCount(Number(event.target.value))}
                onBlur={() => setCount(clampQuestionCount(kind, count))}
              />
              <p className="text-muted-foreground text-xs">
                Entre {limits.min} et {limits.max}.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`ai-${kind}-language`} required>
                Langue
              </Label>
              <Select value={selectedLanguage} onValueChange={setLanguage} disabled={pending}>
                <SelectTrigger id={`ai-${kind}-language`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languageOptions(sourceLocale).map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <ExistingQuestions
            kind={kind}
            existing={existing}
            mode={mode}
            pending={pending}
            confirmed={willReplace ? confirmed : null}
            onModeChange={(value) => {
              setMode(value);
              setConfirmed(false);
            }}
            onConfirmChange={setConfirmed}
          />

          <AiCostLine
            status={status.data}
            kind={kind}
            label={kind === "quiz" ? "Génération du quiz" : "Génération de l'examen"}
          />

          <GenerationFeedback pending={pending} error={mutation.isError ? mutation.error : null} />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={pending}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={pending || !canSubmitGeneration(kind, mode, confirmed) || !affordable}
            >
              {pending ? <Spinner /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
              Générer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
