/** Logique pure de la fiche cours (aucune dépendance React) : testée dans landing.test.ts. */

/** Texte d'au moins ce nombre de caractères (ou de lignes) : le bouton « Voir plus » est proposé. */
export const DESCRIPTION_CLAMP_CHARS = 420;
export const DESCRIPTION_CLAMP_LINES = 6;

/**
 * « Ce que vous allez apprendre » : l'API ne fournit pas d'objectifs, on reprend donc les titres des
 * modules (dédoublonnés, non vides), limités à `max` éléments.
 */
export function learnItems(modules: ReadonlyArray<{ title: string }>, max = 8): string[] {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const module of modules) {
    const title = module.title.trim();
    const key = title.toLowerCase();
    if (!title || seen.has(key)) continue;
    seen.add(key);
    items.push(title);
    if (items.length >= max) break;
  }
  return items;
}

/**
 * Objectifs pédagogiques saisis par le formateur (nettoyés, dédoublonnés) ; à défaut, repli sur les titres
 * des modules (`learnItems`).
 */
export function learningPoints(
  objectives: ReadonlyArray<string> | undefined,
  modules: ReadonlyArray<{ title: string }>,
  max = 8,
): string[] {
  const seen = new Set<string>();
  const own: string[] = [];
  for (const objective of objectives ?? []) {
    const text = objective.trim();
    const key = text.toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    own.push(text);
  }
  return own.length > 0 ? own : learnItems(modules, max);
}

/** Indices des modules ouverts après « Tout développer » / « Tout réduire ». */
export function toggleAll(open: ReadonlySet<number>, total: number): Set<number> {
  return open.size >= total ? new Set() : new Set(Array.from({ length: total }, (_, index) => index));
}

export function toggleOne(open: ReadonlySet<number>, index: number): Set<number> {
  const next = new Set(open);
  if (next.has(index)) next.delete(index);
  else next.add(index);
  return next;
}

/** La description est-elle assez longue pour être repliée ? */
export function isLongText(text: string): boolean {
  return text.length > DESCRIPTION_CLAMP_CHARS || text.split("\n").length > DESCRIPTION_CLAMP_LINES;
}

/** Initiales d'un nom (avatar du formateur) : 2 lettres au plus. */
export function initials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => Array.from(part)[0] ?? "");
  const first = letters[0] ?? "";
  const last = letters[letters.length - 1] ?? "";
  return (letters.length > 1 ? first + last : first).toUpperCase();
}
