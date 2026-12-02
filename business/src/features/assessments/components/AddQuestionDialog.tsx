"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller } from "react-hook-form";

import { useAddQuestion } from "../hooks/useAssessmentMutations";
import type {
  AssessmentScope,
  CreateQuestionValues,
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
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/features/rich-text/components/RichTextEditor";
import { ApiError } from "@/lib/api-client";

/** Dialogue d'ajout d'une question de quiz ou d'examen (ENT-27/ENT-34). Pas d'édition : le backend n'expose aucune route de modification. */
export function AddQuestionDialog({ scope }: { scope: AssessmentScope }) {
  const [open, setOpen] = useState(false);
  const addQuestion = useAddQuestion(scope);

  const form = useQuestionForm();
  const { register, control, handleSubmit, watch, fields, append, remove, errors } = form;
  const type = watch("type");
  const isMultiple = type === "MULTIPLE_CHOICE";
  const isTrueFalse = type === "TRUE_FALSE";

  async function onSubmit(values: CreateQuestionValues) {
    await addQuestion.mutateAsync(values);
    form.reset();
    setOpen(false);
  }

  const optionsError = errors.options?.message ?? errors.options?.root?.message;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4" />
          Ajouter une question
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nouvelle question</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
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
                <Input
                  placeholder={`Réponse ${index + 1}`}
                  readOnly={isTrueFalse}
                  {...register(`options.${index}.label`)}
                />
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
            <Textarea
              id="question-explanation"
              rows={2}
              placeholder="Ex. : explication affichée après la correction"
              {...register("explanation")}
            />
          </div>

          {addQuestion.isError && (
            <p className="text-danger text-xs">
              {addQuestion.error instanceof ApiError
                ? addQuestion.error.message
                : "Ajout impossible."}
            </p>
          )}

          <DialogFooter>
            <Button type="submit" disabled={form.isSubmitting}>
              {form.isSubmitting && <Spinner />}
              Ajouter
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
