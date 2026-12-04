"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { catalogueHref } from "../lib/catalogue-filters";
import type { CatalogueFilters, CatalogueSort } from "../lib/catalogue-filters";
import { createDraftCounter, fetchDraftTotal } from "../lib/draft-count";

import { FiltersDrawerContext } from "./FiltersContext";

import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const SORTS: [CatalogueSort, (t: ReturnType<typeof useCopy>["vitrine"]["filters"]) => string][] = [
  ["recent", (t) => t.sortRecent],
  ["popular", (t) => t.sortPopular],
  ["rating", (t) => t.sortRated],
  ["price_asc", (t) => t.sortPriceAsc],
  ["price_desc", (t) => t.sortPriceDesc],
  ["title", (t) => t.sortTitle],
  ["duration_asc", (t) => t.sortDurationAsc],
  ["duration_desc", (t) => t.sortDurationDesc],
];

/** Tri : navigation vers l'URL triée (l'état reste dans l'adresse). */
function SortSelect({ filters }: { filters: CatalogueFilters }) {
  const copy = useCopy();
  const router = useRouter();
  const t = copy.vitrine.filters;
  return (
    <div className="ms-auto flex items-center gap-2">
      <label htmlFor="results-sort" className="hidden text-sm font-bold sm:block">
        {t.sort}
      </label>
      <select
        id="results-sort"
        value={filters.sort}
        onChange={(event) => router.push(catalogueHref(filters, { sort: event.target.value as CatalogueSort }))}
        className="min-h-[44px] rounded-md border border-ink/60 bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {SORTS.map(([value, label]) => (
          <option key={value} value={value}>
            {label(t)}
          </option>
        ))}
      </select>
    </div>
  );
}

interface FiltersLayoutProps {
  filters: CatalogueFilters;
  total: number;
  /** Texte du nombre de résultats (déjà localisé). */
  heading: React.ReactNode;
  /** Barre latérale de filtres (rendue côté serveur). */
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Mise en page résultats façon Udemy : filtres à gauche (tiroir plein écran sur mobile via le bouton « Filtres »),
 * barre d'outils (filtres, tri à droite) et résultats.
 */
export function FiltersLayout({ filters, total, heading, sidebar, children }: FiltersLayoutProps) {
  const copy = useCopy();
  const [open, setOpen] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const applyRef = useRef<(() => void) | null>(null);
  const setApply = useCallback((apply: (() => void) | null) => {
    applyRef.current = apply;
  }, []);
  // Compteur du bouton « Afficher N résultats » : interroge le catalogue avec le brouillon (anti-rebond, annulation).
  const [draftTotal, setDraftTotal] = useState<number | undefined>();
  const [counting, setCounting] = useState(false);
  const counter = useMemo(
    () => createDraftCounter({ load: fetchDraftTotal, onResult: setDraftTotal, onLoading: setCounting }),
    [],
  );
  const setDraftFilters = useCallback((draft: CatalogueFilters) => counter.request(draft), [counter]);
  const drawer = useMemo(() => ({ drawerOpen: open, setApply, setDraftFilters }), [open, setApply, setDraftFilters]);
  useEffect(() => {
    if (!open) {
      counter.stop();
      setDraftTotal(undefined);
    }
  }, [open, counter]);
  useEffect(() => () => counter.stop(), [counter]);
  // Repli : sans réponse (ou après erreur), on affiche le nombre courant de la page.
  const shownTotal = draftTotal ?? total;

  useEffect(() => {
    if (!open) return;
    const button = openButton.current;
    closeButton.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)] lg:items-start">
      <div className="flex flex-wrap items-center gap-3 lg:col-start-2 lg:row-start-1">
        <button
          ref={openButton}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="flex min-h-[44px] items-center gap-2 rounded-md border border-ink px-4 text-sm font-bold hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {copy.shell.filters}
        </button>
        <div className="text-sm text-subtle" aria-live="polite">
          {heading}
        </div>
        <SortSelect filters={filters} />
      </div>

      <aside
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
        aria-label={copy.shell.filters}
        className={cn(
          open ? "fixed inset-0 z-50 flex flex-col overflow-y-auto bg-card" : "hidden lg:block",
          "lg:static lg:z-auto lg:row-start-1 lg:row-span-2 lg:block lg:overflow-visible lg:bg-transparent",
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-2 lg:hidden">
          <p className="font-display text-lg font-bold">{copy.shell.filters}</p>
          <button
            ref={closeButton}
            type="button"
            onClick={() => setOpen(false)}
            aria-label={copy.common.close}
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <FiltersDrawerContext.Provider value={drawer}>
          <div className="flex-1 px-4 lg:px-0">{sidebar}</div>
        </FiltersDrawerContext.Provider>
        <div className="sticky bottom-0 border-t border-line bg-card p-4 lg:hidden">
          <button
            type="button"
            onClick={() => {
              applyRef.current?.();
              setOpen(false);
            }}
            aria-busy={counting}
            className={cn(
              "min-h-[48px] w-full rounded-md bg-primary px-4 text-sm font-bold text-primary-foreground transition-opacity hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none",
              counting && "opacity-70",
            )}
          >
            {copy.shell.showResults(shownTotal)}
          </button>
          <p role="status" aria-live="polite" className="sr-only">
            {counting ? "" : copy.shell.showResults(shownTotal)}
          </p>
        </div>
      </aside>

      <div className="min-w-0 lg:col-start-2 lg:row-start-2">{children}</div>
    </div>
  );
}
