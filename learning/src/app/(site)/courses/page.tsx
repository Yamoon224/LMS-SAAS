import type { Metadata } from "next";

import { ErrorState } from "@/components/feedback/states";
import { getCatalogue } from "@/features/catalogue/api/catalogue.server";
import { CatalogueEmptyState } from "@/features/catalogue/components/CatalogueEmptyState";
import { CatalogueFilters } from "@/features/catalogue/components/CatalogueFilters";
import { CataloguePagination } from "@/features/catalogue/components/CataloguePagination";
import { CourseRow } from "@/features/catalogue/components/CourseRow";
import { FiltersLayout } from "@/features/catalogue/components/FiltersLayout";
import {
  hasActiveFilters,
  parseCatalogueFilters,
} from "@/features/catalogue/lib/catalogue-filters";
import type { RawSearchParams } from "@/features/catalogue/lib/catalogue-filters";
import { getTenantProfile } from "@/features/tenant/tenant.server";
import { getCopy } from "@/lib/i18n/server";

interface PageProps {
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const [copy, tenant, params] = await Promise.all([getCopy(), getTenantProfile(), searchParams]);
  const { filters } = parseCatalogueFilters(params);
  const title = `${copy.catalogue.title} · ${tenant.name}`;
  return {
    title,
    description: copy.catalogue.subtitle,
    // Les variantes filtrées/paginées ne sont pas indexées : la page canonique est le catalogue nu.
    alternates: { canonical: "/courses" },
    robots:
      hasActiveFilters(filters) || filters.page > 1 || filters.sort !== "recent"
        ? { index: false, follow: true }
        : undefined,
    openGraph: {
      title,
      description: copy.catalogue.subtitle,
      type: "website",
      siteName: tenant.name,
    },
    twitter: { card: "summary", title, description: copy.catalogue.subtitle },
  };
}

/** Catalogue / résultats de recherche : Server Component (SEO), filtres et pagination portés par l'URL. */
export default async function CataloguePage({ searchParams }: PageProps) {
  const { filters, invalid } = parseCatalogueFilters(await searchParams);
  const [result, copy] = await Promise.all([getCatalogue(filters), getCopy()]);

  return (
    <>
      <h1 className="font-display mb-6 text-2xl font-bold tracking-tight sm:text-3xl">
        {filters.q ? copy.shell.resultsFor(result.ok ? result.data.total : 0, filters.q) : copy.catalogue.title}
      </h1>
      {invalid && (
        <p role="status" className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {copy.vitrine.filters.invalid}
        </p>
      )}
      {!result.ok ? (
        <ErrorState
          title={copy.catalogue.errorTitle}
          detail={`${result.message} ${copy.vitrine.catalogue.reloadHint}`}
        />
      ) : (
        <FiltersLayout
          filters={filters}
          total={result.data.total}
          heading={filters.q ? null : copy.catalogue.resultCount(result.data.total)}
          sidebar={<CatalogueFilters filters={filters} facets={result.data.facets} />}
        >
          <div className="flex flex-col gap-5">
            {result.data.items.length === 0 ? (
              <CatalogueEmptyState
                message={
                  hasActiveFilters(filters) ? copy.catalogue.noResults : copy.catalogue.empty
                }
                action={
                  hasActiveFilters(filters)
                    ? { href: "/courses", label: copy.vitrine.filters.reset }
                    : undefined
                }
              />
            ) : (
              <ul className="flex flex-col">
                {result.data.items.map((course, index) => (
                  <CourseRow key={course.id} course={course} priority={index < 3} />
                ))}
              </ul>
            )}
            <CataloguePagination
              copy={copy}
              filters={filters}
              page={result.data.page}
              totalPages={result.data.totalPages}
            />
          </div>
        </FiltersLayout>
      )}
    </>
  );
}
