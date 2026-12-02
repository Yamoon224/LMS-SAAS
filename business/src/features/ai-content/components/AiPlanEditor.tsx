"use client";

import { Trash2 } from "lucide-react";

import { removeLesson, removeModule, renameLesson, renameModule } from "../lib/plan-edit";
import type { AiModulePlan } from "../schemas/ai-content.schema";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Étape 2 : plan proposé, modifiable (renommer ou supprimer un module ou une leçon). */
export function AiPlanEditor({
  plan,
  onChange,
  disabled,
}: {
  plan: AiModulePlan[];
  onChange: (plan: AiModulePlan[]) => void;
  disabled: boolean;
}) {
  return (
    <ol className="flex flex-col gap-3">
      {plan.map((module, mi) => (
        <li key={mi} className="border-border rounded-md border p-3">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground w-6 shrink-0 text-sm font-semibold">
              {mi + 1}.
            </span>
            <Input
              aria-label={`Titre du module ${mi + 1}`}
              value={module.title}
              disabled={disabled}
              maxLength={200}
              onChange={(event) => onChange(renameModule(plan, mi, event.target.value))}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              aria-label={`Supprimer le module ${mi + 1}`}
              onClick={() => onChange(removeModule(plan, mi))}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          {module.description && (
            <p className="text-muted-foreground mt-1 ps-8 text-xs">{module.description}</p>
          )}
          <ul className="mt-2 flex flex-col gap-2 ps-8">
            {module.lessons.map((lesson, li) => (
              <li key={li} className="flex items-center gap-2">
                <Input
                  aria-label={`Titre de la leçon ${li + 1} du module ${mi + 1}`}
                  value={lesson.title}
                  disabled={disabled}
                  maxLength={200}
                  onChange={(event) => onChange(renameLesson(plan, mi, li, event.target.value))}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={disabled}
                  aria-label={`Supprimer la leçon ${li + 1} du module ${mi + 1}`}
                  onClick={() => onChange(removeLesson(plan, mi, li))}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
