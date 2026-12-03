import type { Locale } from "./locales";

/** Même forme que l'objet, toutes les feuilles étant des chaînes. */
export type DeepString<T> = { [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };

/** Un jeu de textes par langue : le compilateur refuse une langue ou une clé manquante. */
export type Sections<T> = Record<Locale, T>;
