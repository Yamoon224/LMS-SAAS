"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { useExam } from "../hooks/useAssessment";

import { AiGenerateQuestionsDialog } from "./AiGenerateQuestionsDialog";
import { ExamRulesForm } from "./ExamRulesForm";
import { QuestionManager } from "./QuestionManager";

import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";

/** Page de l'examen final d'une formation (ENT-34) : règles de passage puis questions. */
export function ExamPage({ courseId }: { courseId: string }) {
  const { data: exam, isLoading, isError, error } = useExam(courseId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/courses/${courseId}`}
          className="text-muted-foreground hover:text-brand mb-2 flex items-center gap-1 text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à la fiche formation
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Examen final</h1>
          <div className="flex flex-wrap items-start gap-3">
            <Link
              href={`/courses/${courseId}/exam/attempts`}
              className="text-brand flex min-h-[44px] items-center text-sm font-medium hover:underline"
            >
              Voir les tentatives des apprenants
            </Link>
            <AiGenerateQuestionsDialog kind="exam" courseId={courseId} />
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}

      {isError && (
        <div className="border-danger/30 bg-danger/5 text-danger rounded-lg border p-4 text-sm">
          {error instanceof ApiError || error instanceof Error
            ? error.message
            : "Impossible de charger l'examen."}
        </div>
      )}

      {!isLoading && !isError && exam !== undefined && (
        <>
          <ExamRulesForm key={exam?.id ?? "new"} courseId={courseId} exam={exam} />
          <QuestionManager scope={{ kind: "exam", courseId }} questions={exam?.questions ?? null} />
        </>
      )}
    </div>
  );
}
