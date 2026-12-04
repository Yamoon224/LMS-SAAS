import "server-only";

import { filtersToApiQuery } from "../lib/catalogue-filters";
import type { CatalogueFilters } from "../lib/catalogue-filters";
import { cataloguePageSchema, courseDetailSchema, instructorProfileSchema } from "../schemas/course.schema";

import { getLocale } from "@/lib/i18n/server";
import { serverGet } from "@/lib/server-api";

/** Catalogue public filtré, trié et paginé côté backend, rendu côté serveur (SEO / premier affichage rapide). */
export async function getCatalogue(filters: CatalogueFilters, pageSize?: number) {
  // Titres et sous-titres dans la langue de l'interface (repli sur la langue d'origine côté API).
  const locale = await getLocale();
  return serverGet(`/public/courses?${filtersToApiQuery(filters, pageSize)}&locale=${locale}`, cataloguePageSchema);
}

/** Profil public d'un formateur et ses formations publiées (404 si inconnu ou sans formation publiée). */
export function getInstructor(id: string) {
  return serverGet(`/public/instructors/${encodeURIComponent(id)}`, instructorProfileSchema);
}

export async function getCourse(id: string) {
  const locale = await getLocale();
  return serverGet(`/public/courses/${encodeURIComponent(id)}?locale=${locale}`, courseDetailSchema);
}
