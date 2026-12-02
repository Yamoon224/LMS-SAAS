import Link from "next/link";

import { catalogueHref } from "../lib/catalogue-filters";
import type { CatalogueFilters as Filters } from "../lib/catalogue-filters";
import type { CataloguePage } from "../schemas/course.schema";

import { LOCALE_NAMES, isLocale } from "@/lib/i18n/locales";
import type { Copy } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

const fieldClass =
  "min-h-[44px] w-full rounded-lg border border-line bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-subtle text-xs font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

function CategoryNav({
  copy,
  filters,
  facets,
  total,
}: {
  copy: Copy;
  filters: Filters;
  facets: CataloguePage["facets"];
  total?: number;
}) {
  if (facets.categories.length === 0) return null;
  return (
    <nav
      aria-label={copy.catalogue.categoryLabel}
      className="border-line bg-card rounded-xl border p-2"
    >
      <p className="text-subtle px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider">
        {copy.catalogue.categoryLabel}
      </p>
      <ul className="flex flex-col">
        {[{ value: undefined, count: total }, ...facets.categories].map((item) => {
          const active = filters.category === item.value;
          return (
            <li key={item.value ?? "all"}>
              <Link
                href={catalogueHref(filters, { category: item.value })}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "group relative flex min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 text-sm transition-colors",
                  active
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-subtle hover:bg-primary/5 hover:text-ink",
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="bg-primary absolute inset-y-2 start-0 w-1 rounded-full"
                  />
                )}
                <span className="truncate">{item.value ?? copy.catalogue.allCategories}</span>
                {item.count !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs tabular-nums",
                      active ? "bg-primary text-primary-foreground" : "bg-line/60 text-subtle",
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Filtres du catalogue : formulaire GET natif (fonctionne sans JavaScript, état dans l'URL, liens partageables).
 * Composant serveur : aucune logique côté client.
 */
export function CatalogueFilters({
  copy,
  filters,
  facets,
  total,
}: {
  copy: Copy;
  filters: Filters;
  facets: CataloguePage["facets"];
  total?: number;
}) {
  const t = copy.vitrine.filters;
  const sorts: [string, string][] = [
    ["recent", t.sortRecent],
    ["price_asc", t.sortPriceAsc],
    ["price_desc", t.sortPriceDesc],
    ["title", t.sortTitle],
    ["duration_asc", t.sortDurationAsc],
    ["duration_desc", t.sortDurationDesc],
  ];

  return (
    <div className="flex flex-col gap-5">
      <CategoryNav copy={copy} filters={filters} facets={facets} total={total} />

      <form
        action="/courses"
        method="get"
        role="search"
        aria-label={t.title}
        className="border-line bg-card grid grid-cols-1 gap-3 rounded-xl border p-4"
      >
        {filters.category && <input type="hidden" name="category" value={filters.category} />}
        <div>
          <Field label={copy.catalogue.searchLabel} htmlFor="f-q">
            <input
              id="f-q"
              type="search"
              name="q"
              defaultValue={filters.q ?? ""}
              maxLength={100}
              placeholder={copy.catalogue.searchPlaceholder}
              className={fieldClass}
            />
          </Field>
        </div>
        <Field label={t.language} htmlFor="f-language">
          <select
            id="f-language"
            name="language"
            defaultValue={filters.language ?? ""}
            className={fieldClass}
          >
            <option value="">{t.allLanguages}</option>
            {facets.languages.map((facet) => (
              <option key={facet.value} value={facet.value}>
                {isLocale(facet.value) ? LOCALE_NAMES[facet.value] : facet.value.toUpperCase()}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.level} htmlFor="f-level">
          <select
            id="f-level"
            name="level"
            defaultValue={filters.level ?? ""}
            className={fieldClass}
          >
            <option value="">{t.allLevels}</option>
            {facets.levels.map((facet) => (
              <option key={facet.value} value={facet.value}>
                {copy.levels[facet.value] ?? facet.value}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.price} htmlFor="f-price">
          <select
            id="f-price"
            name="price"
            defaultValue={filters.price ?? ""}
            className={fieldClass}
          >
            <option value="">{t.priceAll}</option>
            <option value="free">{t.priceFree}</option>
            <option value="paid">{t.pricePaid}</option>
          </select>
        </Field>
        <Field label={t.sort} htmlFor="f-sort">
          <select id="f-sort" name="sort" defaultValue={filters.sort} className={fieldClass}>
            {sorts.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.minPrice} htmlFor="f-min">
          <input
            id="f-min"
            placeholder={copy.placeholders.minPrice}
            type="number"
            name="minPrice"
            min={0}
            inputMode="numeric"
            defaultValue={filters.minPrice ?? ""}
            className={fieldClass}
          />
        </Field>
        <Field label={t.maxPrice} htmlFor="f-max">
          <input
            id="f-max"
            placeholder={copy.placeholders.maxPrice}
            type="number"
            name="maxPrice"
            min={0}
            inputMode="numeric"
            defaultValue={filters.maxPrice ?? ""}
            className={fieldClass}
          />
        </Field>
        <div className="flex items-end gap-2 pt-1">
          <button
            type="submit"
            className="bg-primary text-primary-foreground hover:bg-primary/90 min-h-[44px] rounded-lg px-5 text-sm font-semibold"
          >
            {t.apply}
          </button>
          <Link
            href="/courses"
            className="border-line text-subtle hover:text-ink flex min-h-[44px] items-center rounded-lg border px-4 text-sm font-medium"
          >
            {t.reset}
          </Link>
        </div>
      </form>
    </div>
  );
}
