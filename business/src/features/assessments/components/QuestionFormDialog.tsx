"use client";

import { Plus, Trash2 } from "lucide-react";
import { Controller } from "react-hook-form";

import { useAddQuestion, useUpdateQuestion } from "../hooks/useAssessmentMutations";
import type {
  AssessmentScope,
  CreateQuestionValues,
  Question,
  QuestionType,
} from "../schemas/assessment.schema";
import { QUESTION_TYPE_LABELS } from "../schemas/assessment.schema";

import { useQuestionForm } from "./useQuestionForm";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { InlineRichTextInput } from "@/features/rich-text/components/InlineRichTextInput";
import { RichTextEditor } from "@/features/rich-text/components/RichTextEditor";
import { ApiError } from "@/lib/api-client";

interface QuestionFormDialogProps {
  scope: AssessmentScope;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Absent = création ; présent = modification de cette question. */
  question?: Question;
}

/**
 * Dialogue de création ou de modification d'une question de quiz ou d'examen (ENT-27/ENT-34).
 * Le formulaire est monté à chaque ouverture : un nouvel état par question éditée.
 */
export function QuestionFormDialog({
  scope,
  open,
  onOpenChange,
  question,
}: QuestionFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{question ? "Modifier la question" : "Nouvelle question"}</DialogTitle>
        </DialogHeader>
        <QuestionForm scope={scope} question={question} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function QuestionForm({
  scope,
  question,
  onDone,
}: {
  scope: AssessmentScope;
  question?: Question;
  onDone: () => void;
}) {
  const addQuestion = useAddQuestion(scope);
  const updateQuestion = useUpdateQuestion(scope);
  const mutation = question ? updateQuestion : addQuestion;

  const form = useQuestionForm(question);
  const { register, control, handleSubmit, watch, fields, append, remove, errors } = form;
  const type = watch("type");
  const isMultiple = type === "MULTIPLE_CHOICE";
  const isTrueFalse = type === "TRUE_FALSE";

  async function onSubmit(values: CreateQuestionValues) {
    if (question) {
      const result = await updateQuestion.mutateAsync({ questionId: question.id, values });
      if (result.answersAffected) {
        toast.info(
          `Réponses modifiées : ${result.attemptsCount} tentative(s) ont déjà tiré cette question. Les notes déjà calculées ne changent pas, mais les corrections affichées reflètent désormais ces réponses.`,
        );
      }
    } else {
      await addQuestion.mutateAsync(values);
    }
    onDone();
  }

  const optionsError = errors.options?.message ?? errors.options?.root?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {question && (
        <p className="border-border text-muted-foreground rounded-lg border border-dashed p-3 text-xs">
          Le texte peut toujours être modifié. Changer les réponses ou les bonnes réponses
          d&apos;une question déjà passée par des apprenants ne recalcule pas leurs notes, mais
          modifie les corrections qui leur sont affichées.
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label required>Type</Label>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(value) => form.changeType(value as QuestionType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(QUESTION_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="question-points" required>
            Points
          </Label>
          <Input
            id="question-points"
            placeholder="Ex. : 2"
            type="number"
            min={1}
            {...register("points", { valueAsNumber: true })}
          />
          {errors.points && <p className="text-danger text-xs">{errors.points.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="question-statement" required>
          Énoncé
        </Label>
        <Controller
          control={control}
          name="statementHtml"
          render={({ field }) => (
            <RichTextEditor
              id="question-statement"
              label="Énoncé de la question"
              compact
              value={field.value ?? ""}
              onChange={field.onChange}
            />
          )}
        />
        {errors.statementHtml && (
          <p className="text-danger text-xs">{errors.statementHtml.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label required>
          Réponses (
          {isMultiple ? "cochez toutes les bonnes réponses" : "sélectionnez la bonne réponse"})
        </Label>
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2">
            <input
              type={isMultiple ? "checkbox" : "radio"}
              name="correct-option"
              className="accent-brand h-4 w-4 shrink-0"
              aria-label={`Réponse ${index + 1} correcte`}
              checked={Boolean(watch(`options.${index}.isCorrect`))}
              onChange={(event) => form.setCorrect(index, event.target.checked)}
            />
            {isTrueFalse ? (
              <Input
                placeholder={`Réponse ${index + 1}`}
                readOnly
                {...register(`options.${index}.label`)}
              />
            ) : (
              <Controller
                control={control}
                name={`options.${index}.label`}
                render={({ field: labelField }) => (
                  <InlineRichTextInput
                    label={`Réponse ${index + 1}`}
                    placeholder={`Réponse ${index + 1}`}
                    value={labelField.value ?? ""}
                    onChange={labelField.onChange}
                  />
                )}
              />
            )}
            {!isTrueFalse && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={fields.length <= 2}
                onClick={() => remove(index)}
                aria-label="Retirer la réponse"
              >
                <Trash2 className="text-danger h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
        {errors.options?.map?.((optionError, index) =>
          optionError?.label ? (
            <p key={index} className="text-danger text-xs">
              Réponse {index + 1} : {optionError.label.message}
            </p>
          ) : null,
        )}
        {optionsError && <p className="text-danger text-xs">{optionsError}</p>}
        {!isTrueFalse && (
          <div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => append({ label: "", isCorrect: false })}
            >
              <Plus className="h-4 w-4" />
              Ajouter une réponse
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="question-explanation">Explication (optionnelle)</Label>
        <Controller
          control={control}
          name="explanation"
          render={({ field }) => (
            <RichTextEditor
              id="question-explanation"
              label="Explication de la question"
              compact
              value={field.value ?? ""}
              onChange={field.onChange}
            />
          )}
        />
        <p className="text-muted-foreground text-xs">
          Affichée à l&apos;apprenant après la correction.
        </p>
      </div>

      {mutation.isError && (
        <p className="text-danger text-xs">
          {mutation.error instanceof ApiError
            ? mutation.error.message
            : question
              ? "Modification impossible."
              : "Ajout impossible."}
        </p>
      )}

      <DialogFooter>
        <Button type="submit" disabled={form.isSubmitting}>
          {form.isSubmitting && <Spinner />}
          {question ? "Enregistrer" : "Ajouter"}
        </Button>
      </DialogFooter>
    </form>
  );
}
