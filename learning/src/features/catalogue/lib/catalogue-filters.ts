/**
 * PUB-02 : état des filtres du catalogue, porté par l'URL (liens partageables, rendu serveur). Fonctions pures.
 * Les valeurs hors liste blanche sont écartées (et signalées) : l'écran reste utilisable, le backend reste la
 * source de vérité (il répond 400 à un paramètre invalide).
 */

export const CATALOGUE_SORTS = ["recent", "price_asc", "price_desc", "title", "duration_asc", "duration_desc", "popular", "rating"] as const;
export type CatalogueSort = (typeof CATALOGUE_SORTS)[number];

export const PRICE_FILTERS = ["free", "paid"] as const;
export type PriceFilter = (typeof PRICE_FILTERS)[number];

export const CATALOGUE_PAGE_SIZE = 12;
const MAX_TEXT = 100;

export interface CatalogueFilters {
  category?: string;
  /** Valeurs multiples (cases à cocher) ; absent = pas de filtre. */
  language?: string[];
  level?: string[];
  price?: PriceFilter;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
  sort: CatalogueSort;
  page: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

export interface ParsedFilters {
  filters: CatalogueFilters;
  /** Vrai si au moins un paramètre de l'adresse était invalide et a été ignoré. */
  invalid: boolean;
}

function text(value: string | string[] | undefined): string | undefined | null {
  if (value === undefined || value === "") return undefined;
  if (Array.isArray(value)) return null;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.length > MAX_TEXT ? null : trimmed;
}

function integer(value: string | string[] | undefined, min: number, max: number): number | undefined | null {
  const raw = text(value);
  if (raw === undefined || raw === null) return raw;
  if (!/^\d{1,10}$/.test(raw)) return null;
  const parsed = Number(raw);
  return parsed < min || parsed > max ? null : parsed;
}

const MAX_MULTI = 10;

/**
 * Valeur d'un champ à choix unique, tolérante au « plusieurs valeurs » : sans JavaScript, le formulaire GET envoie
 * un paramètre répété quand on coche deux cases. Règle : on garde la première valeur non vide (l'interface n'en
 * coche alors qu'une, de façon cohérente) ; une valeur hors règle reste rejetée (`null`).
 */
function firstText(value: string | string[] | undefined): string | undefined | null {
  if (!Array.isArray(value)) return text(value);
  if (value.length > MAX_MULTI) return null;
  let first: string | undefined;
  for (const entry of value) {
    const parsed = text(entry);
    if (parsed === null) return null;
    if (first === undefined) first = parsed;
  }
  return first;
}

/**
 * Prix : « gratuit » ET « payant » cochés ensemble s'annulent (aucun filtre de prix) ; sinon la valeur unique.
 * Toute valeur hors liste blanche est rejetée (`null`).
 */
function priceValue(value: string | string[] | undefined): PriceFilter | undefined | null {
  if (!Array.isArray(value)) return checked(text(value), asPrice);
  if (value.length > MAX_MULTI) return null;
  const found = new Set<PriceFilter>();
  for (const entry of value) {
    const parsed = checked(text(entry), asPrice);
    if (parsed === null) return null;
    if (parsed) found.add(parsed);
  }
  return found.size === 1 ? [...found][0] : undefined;
}

function asPrice(v: string): PriceFilter | undefined {
  return (PRICE_FILTERS as readonly string[]).includes(v) ? (v as PriceFilter) : undefined;
}

/**
 * Liste de valeurs : paramètre répété (`?level=A&level=B`) ou séparé par des virgules (`?level=A,B`), les deux
 * pouvant être mêlés. Dédoublonnée ; `null` si une valeur est hors règle ou trop nombreuse.
 */
function list(value: string | string[] | undefined, accept: (v: string) => string | undefined): string[] | undefined | null {
  if (value === undefined) return undefined;
  const parts = (Array.isArray(value) ? value : [value]).flatMap((v) => v.split(","));
  const out: string[] = [];
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    if (part.length > MAX_TEXT) return null;
    const accepted = accept(part);
    if (accepted === undefined) return null;
    if (!out.includes(accepted)) out.push(accepted);
  }
  if (out.length > MAX_MULTI) return null;
  return out.length > 0 ? out : undefined;
}

const LANGUAGE_PATTERN = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;
const LEVEL_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

/** Valeur issue de `text()` restreinte à une liste ou un motif ; `null` si elle est hors règle. */
function checked<T extends string>(value: string | undefined | null, accept: (v: string) => T | undefined): T | undefined | null {
  if (value === undefined || value === null) return value;
  return accept(value) ?? null;
}

function normalizedRange(min: number | undefined, max: number | undefined): { minPrice?: number; maxPrice?: number; invalid: boolean } {
  if (min !== undefined && max !== undefined && min > max) return { invalid: true };
  return { minPrice: min, maxPrice: max, invalid: false };
}

export function parseCatalogueFilters(params: RawSearchParams): ParsedFilters {
  let invalid = false;
  const take = <T>(value: T | undefined | null): T | undefined => {
    if (value === null) {
      invalid = true;
      return undefined;
    }
    return value;
  };

  const range = normalizedRange(
    take(integer(params.minPrice, 0, 2_000_000_000)),
    take(integer(params.maxPrice, 0, 2_000_000_000)),
  );
  const filters: CatalogueFilters = {
    category: take(firstText(params.category)),
    language: take(list(params.language, (v) => (LANGUAGE_PATTERN.test(v) ? v.toLowerCase() : undefined))),
    level: take(list(params.level, (v) => (LEVEL_PATTERN.test(v) ? v.toUpperCase() : undefined))),
    price: take(priceValue(params.price)),
    minPrice: range.minPrice,
    maxPrice: range.maxPrice,
    q: take(text(params.q)),
    sort:
      take(checked(text(params.sort), (v) => ((CATALOGUE_SORTS as readonly string[]).includes(v) ? (v as CatalogueSort) : undefined))) ??
      "recent",
    page: take(integer(params.page, 1, 10_000)) ?? 1,
  };
  return { filters, invalid: invalid || range.invalid };
}

/** Paramètres d'URL canoniques : valeurs par défaut omises, ordre stable (liens partageables, SEO). */
export function filtersToSearchParams(filters: CatalogueFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.language?.length) params.set("language", filters.language.join(","));
  if (filters.level?.length) params.set("level", filters.level.join(","));
  if (filters.price) params.set("price", filters.price);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.sort !== "recent") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}

/** Lien vers le catalogue avec ces filtres (modifiés par `override`) ; revient à la page 1 si un filtre change. */
export function catalogueHref(filters: CatalogueFilters, override: Partial<CatalogueFilters> = {}, base = "/courses"): string {
  const changesFilter = Object.keys(override).some((key) => key !== "page");
  const next: CatalogueFilters = { ...filters, ...override, page: override.page ?? (changesFilter ? 1 : filters.page) };
  const query = filtersToSearchParams(next).toString();
  return query ? `${base}?${query}` : base;
}

/** Requête envoyée au backend (`GET /public/courses?…`). */
export function filtersToApiQuery(filters: CatalogueFilters, pageSize = CATALOGUE_PAGE_SIZE): string {
  const params = filtersToSearchParams(filters);
  params.set("pageSize", String(pageSize));
  return params.toString();
}

export function hasActiveFilters(filters: CatalogueFilters): boolean {
  return Boolean(
    filters.q ||
      filters.category ||
      filters.language?.length ||
      filters.level?.length ||
      filters.price ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined,
  );
}

/** Ajoute ou retire `value` de la liste (case à cocher) ; `undefined` si la liste devient vide. */
export function toggleValue(list: string[] | undefined, value: string): string[] | undefined {
  const current = list ?? [];
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return next.length > 0 ? next : undefined;
}
