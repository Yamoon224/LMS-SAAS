"use client";

import { createContext, useContext } from "react";

import type { CatalogueFilters } from "../lib/catalogue-filters";

/** Pont entre le tiroir mobile (`FiltersLayout`) et les cases de filtres : en tiroir, les choix sont appliqués au bouton « Afficher N résultats ». */
export interface FiltersDrawerState {
  /** Vrai quand le tiroir plein écran est ouvert (viewport étroit). */
  drawerOpen: boolean;
  /** Les filtres enregistrent ici la fonction qui applique le brouillon à l'URL. */
  setApply: (apply: (() => void) | null) => void;
  /** Les filtres publient ici le brouillon à chaque case cochée en tiroir : le bouton met à jour son compteur. */
  setDraftFilters: (draft: CatalogueFilters) => void;
}

export const FiltersDrawerContext = createContext<FiltersDrawerState>({
  drawerOpen: false,
  setApply: () => undefined,
  setDraftFilters: () => undefined,
});

export function useFiltersDrawer(): FiltersDrawerState {
  return useContext(FiltersDrawerContext);
}
