/**
 * Traduction des questions (énoncé, explication, libellés de réponses). Fonctions pures (section 13.1).
 *
 * Comme pour les leçons, chaque champ traduit vide ou absent retombe sur le texte d'origine : une question
 * partiellement traduite ne doit jamais s'afficher vide ni sans réponses lisibles. Les identifiants d'options ne
 * changent JAMAIS : la correction et les réponses enregistrées restent communes à toutes les langues.
 */

export interface TranslatableOption {
  id: string;
  label: string;
}

export interface TranslatableQuestion {
  id: string;
  /** Question de quiz de module (QUIZ) ou d'examen final (EXAM). */
  scope: "QUIZ" | "EXAM";
  statementHtml: string;
  explanation: string | null;
  options: TranslatableOption[];
}

export interface QuestionLocaleContent {
  statementHtml: string | null;
  explanation: string | null;
  /** Libellés traduits par identifiant d'option. */
  optionLabels: Record<string, string> | null;
}

export interface QuestionLocaleRecord extends QuestionLocaleContent {
  questionId: string;
  locale: string;
}

function usable(text: string | null | undefined): text is string {
  return typeof text === "string" && text.trim().length > 0;
}

/** Énoncé et réponses d'une question présentée à l'apprenant, dans la langue demandée. */
export function localizeQuestionView<
  T extends { statementHtml: string; options: { id: string; label: string }[] },
>(view: T, translated: QuestionLocaleContent | undefined): T {
  if (!translated) return view;
  const labels = translated.optionLabels ?? {};
  return {
    ...view,
    statementHtml: usable(translated.statementHtml) ? translated.statementHtml : view.statementHtml,
    options: view.options.map((option) => {
      const label = labels[option.id];
      return usable(label) ? { ...option, label } : option;
    }),
  };
}

/** Explication d'une question dans la langue demandée (retombe sur l'originale si non traduite). */
export function localizeExplanation(
  explanation: string | null | undefined,
  translated: QuestionLocaleContent | undefined,
): string | null | undefined {
  if (!translated || !usable(translated.explanation)) return explanation;
  return translated.explanation;
}

/** Libellés d'options valides : seuls les identifiants connus de la question sont conservés (jamais de clé libre). */
export function pickOptionLabels(
  options: readonly TranslatableOption[],
  labels: Record<string, string> | null | undefined,
): Record<string, string> | null {
  if (!labels) return null;
  const known = new Set(options.map((option) => option.id));
  const picked = Object.fromEntries(
    Object.entries(labels).filter(([id, label]) => known.has(id) && usable(label)),
  );
  return Object.keys(picked).length > 0 ? picked : null;
}
