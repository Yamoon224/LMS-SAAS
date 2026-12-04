import Link from "next/link";

import { catalogueHref } from "../lib/catalogue-filters";
import type { CatalogueFilters } from "../lib/catalogue-filters";

import type { Copy } from "@/lib/i18n/types";

const linkClass =
  "flex min-h-[44px] items-center rounded-lg border border-line bg-card px-4 text-sm font-medium hover:text-primary";
const iconClass =
  "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line bg-card text-sm font-medium hover:text-primary";
const iconDisabledClass =
  "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line text-sm text-subtle opacity-50";
const disabledClass =
  "flex min-h-[44px] items-center rounded-lg border border-line px-4 text-sm text-subtle opacity-50";

/** Pagination par liens (rendu serveur, indexable, partageable). */
export function CataloguePagination({
  copy,
  filters,
  page,
  totalPages,
}: {
  copy: Copy;
  filters: CatalogueFilters;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const t = copy.vitrine.pagination;
  const edge = (target: number, enabled: boolean, label: string, glyph: string) =>
    enabled ? (
      <Link
        href={catalogueHref(filters, { page: target })}
        aria-label={label}
        title={label}
        className={iconClass}
      >
        <span aria-hidden="true" className="inline-block rtl:rotate-180">
          {glyph}
        </span>
      </Link>
    ) : (
      <span aria-disabled="true" aria-label={label} className={iconDisabledClass}>
        <span aria-hidden="true" className="inline-block rtl:rotate-180">
          {glyph}
        </span>
      </span>
    );
  return (
    <nav aria-label={t.label} className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {edge(1, page > 1, t.first, "«")}
        {page > 1 ? (
          <Link href={catalogueHref(filters, { page: page - 1 })} rel="prev" className={linkClass}>
            <span aria-hidden="true" className="me-2 inline-block rtl:rotate-180">
              ←
            </span>
            {t.previous}
          </Link>
        ) : (
          <span aria-disabled="true" className={disabledClass}>
            <span aria-hidden="true" className="me-2 inline-block rtl:rotate-180">
              ←
            </span>
            {t.previous}
          </span>
        )}
      </div>
      <span className="text-subtle text-sm" aria-live="polite">
        {t.page(page, totalPages)}
      </span>
      <div className="flex items-center gap-2">
        {page < totalPages ? (
          <Link href={catalogueHref(filters, { page: page + 1 })} rel="next" className={linkClass}>
            {t.next}
            <span aria-hidden="true" className="ms-2 inline-block rtl:rotate-180">
              →
            </span>
          </Link>
        ) : (
          <span aria-disabled="true" className={disabledClass}>
            {t.next}
            <span aria-hidden="true" className="ms-2 inline-block rtl:rotate-180">
              →
            </span>
          </span>
        )}
        {edge(totalPages, page < totalPages, t.last, "»")}
      </div>
    </nav>
  );
}
