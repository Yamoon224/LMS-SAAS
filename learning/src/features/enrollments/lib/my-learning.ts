import type { Enrollment } from "../schemas/enrollment.schema";

export const FILTERS = ["all", "inProgress", "notStarted", "completed", "pending"] as const;
export type LearningFilter = (typeof FILTERS)[number];
export const SORTS = ["default", "title", "progress", "lastAccessed"] as const;
export type LearningSort = (typeof SORTS)[number];

export interface LearningQuery {
  q: string;
  filter: LearningFilter;
  sort: LearningSort;
}

/** Progression connue (0-100) d'une inscription ; `null` si l'API ne la fournit pas. */
export function progressOf(enrollment: Enrollment, byId: ReadonlyMap<string, number>): number | null {
  if (enrollment.status === "COMPLETED") return 100;
  return enrollment.progressPercent ?? byId.get(enrollment.id) ?? null;
}

export function parseFilter(value: string | null | undefined): LearningFilter {
  return (FILTERS as readonly string[]).includes(value ?? "") ? (value as LearningFilter) : "all";
}

export function parseSort(value: string | null | undefined): LearningSort {
  return (SORTS as readonly string[]).includes(value ?? "") ? (value as LearningSort) : "default";
}

function isGranted(status: Enrollment["status"]): boolean {
  return status === "ACTIVE" || status === "COMPLETED";
}

function matchesFilter(enrollment: Enrollment, filter: LearningFilter, progress: number | null): boolean {
  switch (filter) {
    case "all":
      return true;
    case "completed":
      return enrollment.status === "COMPLETED";
    case "pending":
      return enrollment.status === "PENDING_PAYMENT" || enrollment.status === "PENDING_VALIDATION";
    case "notStarted":
      return enrollment.status === "ACTIVE" && (progress ?? 0) === 0;
    case "inProgress":
      return enrollment.status === "ACTIVE" && (progress ?? 0) > 0;
  }
}

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Recherche (titre), filtre et tri des inscriptions ; ne modifie pas la liste d'origine. */
export function applyLearningQuery(
  enrollments: readonly Enrollment[],
  query: LearningQuery,
  progressById: ReadonlyMap<string, number>,
  locale?: string,
): Enrollment[] {
  const needle = normalize(query.q.trim());
  const result = enrollments.filter((e) => {
    if (needle && !normalize(e.courseTitle ?? "").includes(needle)) return false;
    return matchesFilter(e, query.filter, progressOf(e, progressById));
  });
  if (query.sort === "title") {
    return [...result].sort((a, b) => (a.courseTitle ?? "").localeCompare(b.courseTitle ?? "", locale));
  }
  if (query.sort === "progress") {
    return [...result].sort((a, b) => (progressOf(b, progressById) ?? -1) - (progressOf(a, progressById) ?? -1));
  }
  if (query.sort === "lastAccessed") {
    return [...result].sort((a, b) => accessedAt(b) - accessedAt(a));
  }
  return [...result];
}

/** Horodatage du dernier accès (0 si jamais consulté ou date invalide : en fin de liste). */
function accessedAt(enrollment: Enrollment): number {
  const time = enrollment.lastAccessedAt ? Date.parse(enrollment.lastAccessedAt) : 0;
  return Number.isFinite(time) ? time : 0;
}

/** Cours en cours consulté en dernier (repli : premier de la liste du tableau de bord). */
export function latestInProgress<T extends { enrollmentId: string }>(
  items: readonly T[],
  enrollments: readonly Enrollment[] | undefined,
): T | undefined {
  const byId = new Map((enrollments ?? []).map((e) => [e.id, accessedAt(e)] as const));
  let best = items[0];
  for (const item of items) {
    if ((byId.get(item.enrollmentId) ?? 0) > (byId.get(best?.enrollmentId ?? "") ?? 0)) best = item;
  }
  return best;
}

/** Dernière leçon consultée d'une inscription accessible : cible du bouton « Reprendre ». */
export function resumeLessonHref(enrollment: Enrollment): string | null {
  if (!isGranted(enrollment.status) || !enrollment.lastLessonId) return null;
  return `/my-learning/${enrollment.id}/learn/${encodeURIComponent(enrollment.lastLessonId)}`;
}

/** Libellé d'action façon « Commencer / Continuer / Revoir » selon l'état. */
export function cardAction(enrollment: Enrollment, progress: number | null): "start" | "continue" | "review" | "open" {
  if (!isGranted(enrollment.status)) return "open";
  if (enrollment.status === "COMPLETED") return "review";
  return (progress ?? 0) > 0 ? "continue" : "start";
}

/** Lien de la carte : lecteur si l'accès est accordé, sinon fiche de suivi (paiement, validation…). */
export function cardHref(enrollment: Enrollment): string {
  const resume = resumeLessonHref(enrollment);
  if (resume && enrollment.status === "ACTIVE") return resume;
  return isGranted(enrollment.status) ? `/my-learning/${enrollment.id}/learn` : `/my-learning/${enrollment.id}`;
}
