"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import type { AssessmentScope } from "../schemas/assessment.schema";

import { QuestionFormDialog } from "./QuestionFormDialog";

import { Button } from "@/components/ui/button";

/** Bouton + dialogue d'ajout d'une question de quiz ou d'examen (ENT-27/ENT-34). La modification passe par QuestionFormDialog. */
export function AddQuestionDialog({ scope }: { scope: AssessmentScope }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Ajouter une question
      </Button>
      <QuestionFormDialog scope={scope} open={open} onOpenChange={setOpen} />
    </>
  );
}
