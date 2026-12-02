/** Normalise un texte pour la recherche : sans casse ni accents (« Débutant » correspond à « debut »). */
export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export interface SearchableOption {
  value: string;
  label: string;
  /** Texte additionnel pris en compte par la recherche (code de langue, nom natif...). */
  keywords?: string;
}

/** Filtre les options par libellé, valeur ou mots-clés ; une recherche vide renvoie toutes les options. */
export function filterOptions(
  options: readonly SearchableOption[],
  query: string,
): SearchableOption[] {
  const needle = normalizeSearch(query);
  if (needle === "") return [...options];
  return options.filter((option) =>
    normalizeSearch(`${option.label} ${option.value} ${option.keywords ?? ""}`).includes(needle),
  );
}
