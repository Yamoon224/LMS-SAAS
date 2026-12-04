import { filtersToApiQuery } from "./catalogue-filters";
import type { CatalogueFilters } from "./catalogue-filters";

/** Délai avant d'interroger le catalogue après la dernière case cochée. */
export const DRAFT_COUNT_DELAY_MS = 250;

/** Chemin (via le proxy BFF) qui renvoie le total pour les filtres du brouillon : page 1, taille 1. */
export function draftCountPath(draft: CatalogueFilters): string {
  return `/api/backend/public/courses?${filtersToApiQuery({ ...draft, page: 1 }, 1)}`;
}

/** Extrait le total d'une réponse du catalogue ; `undefined` si la forme est inattendue. */
export function parseTotal(payload: unknown): number | undefined {
  const total = (payload as { total?: unknown } | null)?.total;
  return typeof total === "number" && Number.isFinite(total) && total >= 0 ? total : undefined;
}

export async function fetchDraftTotal(draft: CatalogueFilters, signal: AbortSignal): Promise<number> {
  const response = await fetch(draftCountPath(draft), { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`catalogue ${response.status}`);
  const total = parseTotal(await response.json());
  if (total === undefined) throw new Error("catalogue: total absent");
  return total;
}

export interface DraftCounterOptions {
  load: (draft: CatalogueFilters, signal: AbortSignal) => Promise<number>;
  onLoading: (loading: boolean) => void;
  /** Total pour le dernier brouillon ; `undefined` en cas d'erreur (l'appelant se replie sur le nombre courant). */
  onResult: (total: number | undefined) => void;
  delay?: number;
}

/**
 * Compteur « anti-rebond » : chaque `request` remplace la précédente (minuterie annulée, requête en vol annulée par
 * AbortController) ; une réponse obsolète n'est jamais publiée.
 */
export function createDraftCounter({ load, onLoading, onResult, delay = DRAFT_COUNT_DELAY_MS }: DraftCounterOptions) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;

  function cancel() {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    controller?.abort();
    controller = undefined;
  }

  function request(draft: CatalogueFilters) {
    cancel();
    onLoading(true);
    timer = setTimeout(() => {
      timer = undefined;
      const current = new AbortController();
      controller = current;
      load(draft, current.signal).then(
        (total) => {
          if (current.signal.aborted) return;
          onResult(total);
          onLoading(false);
        },
        () => {
          if (current.signal.aborted) return;
          onResult(undefined);
          onLoading(false);
        },
      );
    }, delay);
  }

  /** Arrête tout (tiroir fermé, démontage) sans publier de résultat. */
  function stop() {
    cancel();
    onLoading(false);
  }

  return { request, stop };
}
