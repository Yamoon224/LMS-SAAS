"use client";

import { CheckCircle2, Circle, HelpCircle, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { useRemoveQuestion } from "../hooks/useAssessmentMutations";
import type { AssessmentScope, Question } from "../schemas/assessment.schema";
import { QUESTION_TYPE_LABELS } from "../schemas/assessment.schema";

import { AddQuestionDialog } from "./AddQuestionDialog";
import { QuestionFormDialog } from "./QuestionFormDialog";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { RowActions } from "@/components/ui/row-actions";
import { unwrapInlineHtml } from "@/features/rich-text/lib/inline-html";
import { sanitizeEditorHtml } from "@/features/rich-text/lib/sanitize-html";

const RICH_CLASS =
  "[&_a]:text-brand [&_code]:bg-muted [&_a]:underline [&_code]:rounded [&_code]:px-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-1 [&_ul]:list-disc [&_ul]:pl-5";

/**
 * Liste des questions d'un quiz ou d'un examen (ENT-27/ENT-34) : ajout, modification (dialogue) et suppression.
 * `questions === null` = l'évaluation n'existe pas encore (règles non enregistrées).
 */
export function QuestionManager({
  scope,
  questions,
}: {
  scope: AssessmentScope;
  questions: Question[] | null;
}) {
  const removeQuestion = useRemoveQuestion(scope);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Question | null>(null);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Questions{questions ? ` (${questions.length})` : ""}</CardTitle>
        {questions && <AddQuestionDialog scope={scope} />}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {!questions && (
          <p className="text-muted-foreground text-sm">
            Enregistrez d&apos;abord les règles de passage pour pouvoir ajouter des questions.
          </p>
        )}

        {questions && questions.length === 0 && (
          <div className="border-border flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center">
            <HelpCircle className="text-muted-foreground h-6 w-6" />
            <p className="text-muted-foreground text-sm">Aucune question pour le moment.</p>
          </div>
        )}

        {questions && questions.length > 0 && (
          <ol className="flex flex-col gap-3">
            {questions.map((question, index) => (
              <li key={question.id} className="border-border bg-surface rounded-lg border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-muted-foreground text-xs">{index + 1}.</span>
                      <Badge variant="secondary">{QUESTION_TYPE_LABELS[question.type]}</Badge>
                      <span className="text-muted-foreground text-xs">
                        {question.points} point{question.points > 1 ? "s" : ""}
                      </span>
                    </div>
                    {/* Énoncé : HTML assaini côté serveur puis une seconde fois ici (liste blanche de balises). */}
                    <div
                      className="[&_a]:text-brand [&_code]:bg-muted text-sm font-medium [&_a]:underline [&_code]:rounded [&_code]:px-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-1 [&_ul]:list-disc [&_ul]:pl-5"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeEditorHtml(question.statementHtml),
                      }}
                    />
                    <ul className="mt-2 flex flex-col gap-1">
                      {question.options.map((option) => (
                        <li key={option.id} className="flex items-center gap-2 text-sm">
                          {option.isCorrect ? (
                            <CheckCircle2 className="text-success h-4 w-4 shrink-0" />
                          ) : (
                            <Circle className="text-muted-foreground h-4 w-4 shrink-0" />
                          )}
                          <span
                            className={option.isCorrect ? "font-medium" : "text-muted-foreground"}
                            dangerouslySetInnerHTML={{
                              __html: sanitizeEditorHtml(unwrapInlineHtml(option.label)),
                            }}
                          />
                        </li>
                      ))}
                    </ul>
                    {question.explanation && (
                      <div className="text-muted-foreground mt-2 flex gap-1 text-xs">
                        <span className="shrink-0">Explication :</span>
                        <div
                          className={`whitespace-pre-line [&_p]:whitespace-normal ${RICH_CLASS}`}
                          dangerouslySetInnerHTML={{
                            __html: sanitizeEditorHtml(question.explanation),
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <RowActions label={`Actions pour la question ${index + 1}`}>
                    <DropdownMenuItem onSelect={() => setEditing(question)}>
                      <Pencil /> Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem destructive onSelect={() => setDeleteId(question.id)}>
                      <Trash2 /> Supprimer
                    </DropdownMenuItem>
                  </RowActions>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>

      {editing && (
        <QuestionFormDialog
          scope={scope}
          question={editing}
          open
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Supprimer cette question ?"
        description="La question et ses options seront supprimées. Cette action est irréversible."
        confirmLabel="Supprimer"
        isPending={removeQuestion.isPending}
        onConfirm={() => {
          if (!deleteId) return;
          removeQuestion.mutate(deleteId, { onSettled: () => setDeleteId(null) });
        }}
      />
    </Card>
  );
}
