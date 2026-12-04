import type { Copy } from "./types";

/** Libellé localisé d'une catégorie (la valeur d'origine, en français, reste l'identifiant du filtre). */
export function categoryName(copy: Copy, value: string): string {
  const names: Record<string, string> = copy.vitrine.categoryNames;
  return names[value] ?? value;
}
