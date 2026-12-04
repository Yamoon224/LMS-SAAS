import { DomainError } from "@shared/errors";

/**
 * PUB-02 : filtres, tri et pagination du catalogue public. Fonctions pures (aucune dépendance NestJS ni ORM) :
 * les paramètres bruts de l'URL sont validés par `parseCatalogueQuery` (400 si hors liste blanche), puis appliqués
 * à une liste de formations déjà restreinte aux formations PUBLIÉES du tenant courant.
 */

export class InvalidCatalogueQueryError extends DomainError {
  readonly code = "CATALOGUE_PARAMETRE_INVALIDE";
}

export const CATALOGUE_SORTS = ["recent", "price_asc", "price_desc", "title", "duration_asc", "duration_desc", "popular", "rating"] as const;
export type CatalogueSort = (typeof CATALOGUE_SORTS)[number];

export const PRICE_FILTERS = ["free", "paid"] as const;
export type PriceFilter = (typeof PRICE_FILTERS)[number];

export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 50;
const MAX_PAGE = 10_000;
const MAX_TEXT_LENGTH = 100;
const MAX_PRICE = 2_000_000_000;

export interface CatalogueQuery {
  category?: string;
  /** Filtre multi-valeurs (OU) : une formation est retenue si elle propose AU MOINS une de ces langues. */
  language?: string[];
  /** Filtre multi-valeurs (OU). */
  level?: string[];
  price?: PriceFilter;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
  sort: CatalogueSort;
  page: number;
  pageSize: number;
}

/** Paramètres tels que reçus d'Express : chaînes, ou tableaux/objets si l'URL en répète/imbrique. */
export type RawCatalogueQuery = Record<string, unknown>;

/** Une formation publiée, vue minimale nécessaire aux filtres. */
export interface CatalogueEntry {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  price: number;
  category: string | null;
  level: string | null;
  estimatedDurationMinutes: number | null;
  publishedAt: Date | null;
  sourceLocale: string;
  /** Langues des traductions PUBLIÉES (hors langue d'origine). */
  locales: readonly string[];
  /** Inscrits (accès actif ou terminé) ; absent = 0. */
  studentCount?: number;
  /** Note moyenne ; absent/null = aucun avis. */
  ratingAverage?: number | null;
  ratingCount?: number;
}

function single(raw: RawCatalogueQuery, name: string): string | undefined {
  const value = raw[name];
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string") {
    throw new InvalidCatalogueQueryError(`Paramètre « ${name} » invalide.`);
  }
  return value.trim() || undefined;
}

function boundedText(raw: RawCatalogueQuery, name: string): string | undefined {
  const value = single(raw, name);
  if (value === undefined) return undefined;
  if (value.length > MAX_TEXT_LENGTH) {
    throw new InvalidCatalogueQueryError(`Paramètre « ${name} » trop long (${MAX_TEXT_LENGTH} caractères au plus).`);
  }
  return value;
}

function integer(raw: RawCatalogueQuery, name: string, min: number, max: number): number | undefined {
  const value = single(raw, name);
  if (value === undefined) return undefined;
  if (!/^\d{1,10}$/.test(value)) {
    throw new InvalidCatalogueQueryError(`Paramètre « ${name} » : entier positif attendu.`);
  }
  const parsed = Number(value);
  if (parsed < min || parsed > max) {
    throw new InvalidCatalogueQueryError(`Paramètre « ${name} » hors limites (${min} à ${max}).`);
  }
  return parsed;
}

function oneOf<T extends string>(raw: RawCatalogueQuery, name: string, allowed: readonly T[]): T | undefined {
  const value = single(raw, name);
  if (value === undefined) return undefined;
  if (!(allowed as readonly string[]).includes(value)) {
    throw new InvalidCatalogueQueryError(`Paramètre « ${name} » : valeurs acceptées ${allowed.join(", ")}.`);
  }
  return value as T;
}

const MAX_MULTI_VALUES = 20;

/**
 * Paramètre multi-valeurs : liste séparée par des virgules (`a,b`) ou paramètre répété (`?x=a&x=b`) ;
 * une valeur unique reste acceptée (rétro-compatible). Dédoublonné, plafonné à MAX_MULTI_VALUES.
 */
function multi(raw: RawCatalogueQuery, name: string, pattern: RegExp, message: string, normalize: (v: string) => string): string[] | undefined {
  const value = raw[name];
  const parts = Array.isArray(value) ? value : [value];
  const values: string[] = [];
  for (const part of parts) {
    if (part === undefined || part === "") continue;
    if (typeof part !== "string") throw new InvalidCatalogueQueryError(`Paramètre « ${name} » invalide.`);
    for (const item of part.split(",")) {
      const trimmed = item.trim();
      if (!trimmed) continue;
      if (trimmed.length > MAX_TEXT_LENGTH || !pattern.test(trimmed)) throw new InvalidCatalogueQueryError(message);
      values.push(normalize(trimmed));
    }
  }
  const unique = [...new Set(values)];
  if (unique.length > MAX_MULTI_VALUES) {
    throw new InvalidCatalogueQueryError(`Paramètre « ${name} » : ${MAX_MULTI_VALUES} valeurs au plus.`);
  }
  return unique.length > 0 ? unique : undefined;
}

function parseLanguage(raw: RawCatalogueQuery): string[] | undefined {
  return multi(
    raw,
    "language",
    /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$/,
    "Paramètre « language » : code(s) de langue attendu(s) (ex. fr, en, pt-BR).",
    (v) => v.toLowerCase(),
  );
}

function parseLevel(raw: RawCatalogueQuery): string[] | undefined {
  return multi(raw, "level", /^[A-Za-z0-9_-]{1,40}$/, "Paramètre « level » invalide.", (v) => v.toUpperCase());
}

function parsePriceRange(raw: RawCatalogueQuery): { minPrice?: number; maxPrice?: number } {
  const minPrice = integer(raw, "minPrice", 0, MAX_PRICE);
  const maxPrice = integer(raw, "maxPrice", 0, MAX_PRICE);
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new InvalidCatalogueQueryError("Paramètres « minPrice » et « maxPrice » : le minimum dépasse le maximum.");
  }
  return { minPrice, maxPrice };
}

/** Valide les paramètres bruts. `pageSize` supérieur au maximum est ramené au maximum ; tout le reste hors règle donne 400. */
export function parseCatalogueQuery(raw: RawCatalogueQuery): CatalogueQuery {
  const requestedPageSize = integer(raw, "pageSize", 1, Number.MAX_SAFE_INTEGER);
  return {
    category: boundedText(raw, "category"),
    language: parseLanguage(raw),
    level: parseLevel(raw),
    price: oneOf(raw, "price", PRICE_FILTERS),
    ...parsePriceRange(raw),
    q: boundedText(raw, "q"),
    sort: oneOf(raw, "sort", CATALOGUE_SORTS) ?? "recent",
    page: integer(raw, "page", 1, MAX_PAGE) ?? 1,
    pageSize: Math.min(requestedPageSize ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE),
  };
}

/** Minuscules sans accents, pour une recherche insensible à la casse et aux diacritiques. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function matchesText(entry: CatalogueEntry, needle: string): boolean {
  const haystack = normalizeSearchText(
    [entry.title, entry.subtitle, entry.description, entry.category].filter(Boolean).join(" "),
  );
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

/** Langues proposées par une formation : langue d'origine + traductions publiées. */
export function entryLanguages(entry: Pick<CatalogueEntry, "sourceLocale" | "locales">): string[] {
  return [...new Set([entry.sourceLocale, ...entry.locales].map((code) => code.toLowerCase()))];
}

function matchesAttributes(entry: CatalogueEntry, query: CatalogueQuery): boolean {
  if (query.category && entry.category?.toLowerCase() !== query.category.toLowerCase()) return false;
  if (query.level && !query.level.includes(entry.level?.toUpperCase() ?? "")) return false;
  return !query.language || entryLanguages(entry).some((code) => query.language?.includes(code));
}

function matchesPrice(entry: CatalogueEntry, query: CatalogueQuery): boolean {
  if (query.price === "free" && entry.price !== 0) return false;
  if (query.price === "paid" && entry.price <= 0) return false;
  if (query.minPrice !== undefined && entry.price < query.minPrice) return false;
  return query.maxPrice === undefined || entry.price <= query.maxPrice;
}

export function filterCatalogue<T extends CatalogueEntry>(entries: readonly T[], query: CatalogueQuery): T[] {
  const needle = query.q ? normalizeSearchText(query.q) : undefined;
  return entries.filter(
    (entry) => matchesAttributes(entry, query) && matchesPrice(entry, query) && (!needle || matchesText(entry, needle)),
  );
}

const byTitle = (a: CatalogueEntry, b: CatalogueEntry) => a.title.localeCompare(b.title, "fr", { sensitivity: "base" });
const time = (entry: CatalogueEntry) => entry.publishedAt?.getTime() ?? 0;

/** Tri stable ; les durées inconnues passent toujours en dernier, quel que soit le sens. */
export function sortCatalogue<T extends CatalogueEntry>(entries: readonly T[], sort: CatalogueSort): T[] {
  const withDuration = (direction: 1 | -1) => (a: T, b: T) => {
    const left = a.estimatedDurationMinutes;
    const right = b.estimatedDurationMinutes;
    if (left === null && right === null) return byTitle(a, b);
    if (left === null) return 1;
    if (right === null) return -1;
    return (left - right) * direction || byTitle(a, b);
  };
  const comparators: Record<CatalogueSort, (a: T, b: T) => number> = {
    recent: (a, b) => time(b) - time(a) || byTitle(a, b),
    price_asc: (a, b) => a.price - b.price || byTitle(a, b),
    price_desc: (a, b) => b.price - a.price || byTitle(a, b),
    title: byTitle,
    duration_asc: withDuration(1),
    duration_desc: withDuration(-1),
    popular: (a, b) => (b.studentCount ?? 0) - (a.studentCount ?? 0) || time(b) - time(a) || byTitle(a, b),
    rating: (a, b) => {
      const left = a.ratingAverage ?? null;
      const right = b.ratingAverage ?? null;
      // Les formations sans avis passent toujours en dernier.
      if (left === null && right === null) return byTitle(a, b);
      if (left === null) return 1;
      if (right === null) return -1;
      return right - left || (b.ratingCount ?? 0) - (a.ratingCount ?? 0) || byTitle(a, b);
    },
  };
  return [...entries].sort(comparators[sort]);
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function paginate<T>(entries: readonly T[], page: number, pageSize: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));
  const start = (page - 1) * pageSize;
  return { items: entries.slice(start, start + pageSize), total: entries.length, page, pageSize, totalPages };
}

export interface Facet {
  value: string;
  count: number;
}

export interface CatalogueFacets {
  categories: Facet[];
  languages: Facet[];
  levels: Facet[];
  /** Prix : `free` (gratuit) et `paid` (payant), avec compteurs. */
  prices: Facet[];
}

function countBy(values: readonly (string | null)[]): Facet[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value));
}

/** Valeurs proposées aux filtres, calculées sur TOUT le catalogue publié (pas sur le résultat filtré). */
export function buildFacets(entries: readonly CatalogueEntry[]): CatalogueFacets {
  return {
    categories: countBy(entries.map((entry) => entry.category)),
    languages: countBy(entries.flatMap((entry) => entryLanguages(entry))),
    levels: countBy(entries.map((entry) => entry.level?.toUpperCase() ?? null)),
    prices: [
      { value: "free", count: entries.filter((entry) => entry.price === 0).length },
      { value: "paid", count: entries.filter((entry) => entry.price > 0).length },
    ],
  };
}

export type CourseBadge = "BESTSELLER" | "NEW";

export const BESTSELLER_TOP_RATIO = 0.1;
export const BESTSELLER_MIN_STUDENTS = 5;
export const NEW_BADGE_DAYS = 30;

/**
 * Badges d'une formation. BESTSELLER : parmi les 10 % de formations les plus inscrites du tenant (au moins une
 * place) ET au moins 5 inscrits ; les ex æquo à la frontière sont tous retenus. NEW : publiée depuis moins de 30 jours.
 * `studentCounts` couvre TOUTES les formations publiées du tenant (pas seulement la page affichée).
 */
export function computeBadges(
  course: { id: string; publishedAt: Date | null },
  studentCounts: ReadonlyMap<string, number>,
  now: Date,
): CourseBadge[] {
  const badges: CourseBadge[] = [];
  if (isBestseller(course.id, studentCounts)) badges.push("BESTSELLER");
  if (course.publishedAt && now.getTime() - course.publishedAt.getTime() < NEW_BADGE_DAYS * 86_400_000 && course.publishedAt <= now) {
    badges.push("NEW");
  }
  return badges;
}

function isBestseller(courseId: string, studentCounts: ReadonlyMap<string, number>): boolean {
  const own = studentCounts.get(courseId) ?? 0;
  if (own < BESTSELLER_MIN_STUDENTS) return false;
  const sorted = [...studentCounts.values()].sort((a, b) => b - a);
  const slots = Math.max(1, Math.ceil(sorted.length * BESTSELLER_TOP_RATIO));
  const threshold = sorted[slots - 1] ?? Infinity;
  return own >= threshold;
}
