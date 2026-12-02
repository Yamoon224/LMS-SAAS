export type QuestionGenerationKind = "quiz" | "exam";
export type QuestionGenerationMode = "append" | "replace";

/** Bornes du nombre de questions (le backend impose les mêmes). */
export const QUESTION_COUNT_LIMITS: Record<
  QuestionGenerationKind,
  { min: number; max: number; initial: number }
> = {
  quiz: { min: 3, max: 10, initial: 5 },
  exam: { min: 6, max: 20, initial: 9 },
};

/** Ramène une saisie (éventuellement vide ou décimale) dans les bornes du type d'évaluation. */
export function clampQuestionCount(kind: QuestionGenerationKind, value: number): number {
  const { min, max } = QUESTION_COUNT_LIMITS[kind];
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

/** L'examen est toujours remplacé ; le quiz l'est seulement si l'utilisateur le demande. */
export function replacesExisting(
  kind: QuestionGenerationKind,
  mode: QuestionGenerationMode,
): boolean {
  return kind === "exam" || mode === "replace";
}

/** Le bouton « Générer » est actif seulement si la confirmation de remplacement (le cas échéant) est cochée. */
export function canSubmitGeneration(
  kind: QuestionGenerationKind,
  mode: QuestionGenerationMode,
  confirmed: boolean,
): boolean {
  return !replacesExisting(kind, mode) || confirmed;
}

/** Message de réussite : accord au singulier et rappel de la relecture. */
export function generationSuccessMessage(count: number): string {
  return count === 1
    ? "1 question générée, relisez-la avant publication."
    : `${count} questions générées, relisez-les avant publication.`;
}

/** Langues proposées ; la langue source de la formation est ajoutée si elle n'y figure pas. */
export const GENERATION_LANGUAGES: { value: string; label: string }[] = [
  { value: "fr", label: "Français" },
  { value: "en", label: "Anglais" },
  { value: "es", label: "Espagnol" },
  { value: "pt", label: "Portugais" },
  { value: "ar", label: "Arabe" },
  { value: "zh", label: "Chinois" },
  { value: "ru", label: "Russe" },
  { value: "tr", label: "Turc" },
];

export function languageOptions(
  sourceLocale: string | undefined,
): { value: string; label: string }[] {
  if (!sourceLocale || GENERATION_LANGUAGES.some((language) => language.value === sourceLocale)) {
    return GENERATION_LANGUAGES;
  }
  return [{ value: sourceLocale, label: sourceLocale.toUpperCase() }, ...GENERATION_LANGUAGES];
}
