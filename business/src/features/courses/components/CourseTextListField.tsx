"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useId } from "react";

import { TEXT_LIST_MAX_ITEMS, TEXT_LIST_MAX_LENGTH } from "../schemas/course.schema";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface CourseTextListFieldProps {
  title: string;
  /** Texte d'aide sous le titre. */
  hint?: string;
  /** Libellé accessible d'une ligne, ex. « Objectif » (suivi du numéro). */
  itemLabel: string;
  placeholder?: string;
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}

/**
 * Liste dynamique de textes courts : ajouter, supprimer, monter/descendre une ligne.
 * Utilisée pour « Ce que vous allez apprendre » et « Prérequis ».
 */
export function CourseTextListField({
  title,
  hint,
  itemLabel,
  placeholder,
  value,
  onChange,
  error,
}: CourseTextListFieldProps) {
  const baseId = useId();
  const errorId = `${baseId}-error`;

  const update = (index: number, text: string) =>
    onChange(value.map((item, i) => (i === index ? text : item)));
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));
  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= value.length) return;
    const next = value.map((item, i) => {
      if (i === index) return value[target] ?? item;
      if (i === target) return value[index] ?? item;
      return item;
    });
    onChange(next);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {hint && <p className="text-muted-foreground text-sm">{hint}</p>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {value.length > 0 && (
          <ul className="flex flex-col gap-2">
            {value.map((item, index) => (
              // Les lignes n'ont pas d'identifiant stable : l'index sert de clé (liste courte, édition en place).
              <li key={index} className="flex items-center gap-2">
                <Input
                  aria-label={`${itemLabel} ${index + 1}`}
                  aria-describedby={error ? errorId : undefined}
                  value={item}
                  maxLength={TEXT_LIST_MAX_LENGTH}
                  placeholder={placeholder}
                  onChange={(event) => update(index, event.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Monter ${itemLabel.toLowerCase()} ${index + 1}`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Descendre ${itemLabel.toLowerCase()} ${index + 1}`}
                  disabled={index === value.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Supprimer ${itemLabel.toLowerCase()} ${index + 1}`}
                  onClick={() => remove(index)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        {error && (
          <p id={errorId} role="alert" className="text-danger text-xs">
            {error}
          </p>
        )}
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={value.length >= TEXT_LIST_MAX_ITEMS}
            onClick={() => onChange([...value, ""])}
          >
            <Plus className="size-4" aria-hidden="true" />
            Ajouter une ligne
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
