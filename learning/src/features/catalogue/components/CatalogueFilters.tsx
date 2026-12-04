"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import { catalogueHref, filtersToSearchParams, hasActiveFilters, toggleValue } from "../lib/catalogue-filters";
import type { CatalogueFilters as Filters } from "../lib/catalogue-filters";
import type { CataloguePage } from "../schemas/course.schema";

import { useFiltersDrawer } from "./FiltersContext";

import { useCopy } from "@/lib/i18n/client";
import { LOCALE_NAMES, isLocale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";
import { categoryName } from "@/lib/i18n/category";

const fieldClass =
  "min-h-[44px] w-full rounded-md border border-ink/60 bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

interface Option {
  key: string;
  label: string;
  count?: number;
  checked: boolean;
  /** Nom du champ de formulaire (repli sans JavaScript : GET /courses). */
  name: string;
  onToggle: () => void;
}

/** Section repliable (<details>, sans JavaScript) : titre à plat façon Udemy, options en liste. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-b border-line py-2">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-base font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden="true" className="text-lg transition-transform group-open:rotate-180 motion-reduce:transition-none">
          ⌃
        </span>
      </summary>
      {children}
    </details>
  );
}

/** Liste de vraies cases à cocher (clavier, lecteurs d'écran) ; décocher une case retire le filtre. */
function OptionList({ options }: { options: Option[] }) {
  return (
    <ul className="pb-2">
      {options.map((option) => (
        <li key={option.key}>
          <label
            className={cn(
              "flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md text-sm hover:text-primary",
              option.checked && "font-semibold",
            )}
          >
            <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
              <input
                type="checkbox"
                name={option.name}
                value={option.key}
                checked={option.checked}
                onChange={option.onToggle}
                className="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-sm border text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-1",
                  option.checked ? "border-primary bg-primary" : "border-ink/60",
                )}
              >
                {option.checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
            </span>
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            {option.count !== undefined && <span className="text-xs tabular-nums text-subtle">({option.count})</span>}
          </label>
        </li>
      ))}
    </ul>
  );
}

/**
 * Barre latérale de filtres façon Udemy : sections repliables, vraies cases à cocher, état dans l'URL.
 * Chaque case met à jour l'adresse sans rechargement (`router.replace`, transition, état optimiste) ; en tiroir
 * mobile, les choix sont appliqués au bouton « Afficher N résultats ». Sans JavaScript, le formulaire GET (bouton
 * « Appliquer ») prend le relais ; le rendu serveur reflète l'état de l'adresse.
 */
export function CatalogueFilters({ filters, facets }: { filters: Filters; facets: CataloguePage["facets"] }) {
  const copy = useCopy();
  const t = copy.vitrine.filters;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { drawerOpen, setApply, setDraftFilters } = useFiltersDrawer();
  const [draft, setDraft] = useState<Filters>(filters);
  const draftRef = useRef(draft);
  const drawerRef = useRef(drawerOpen);
  drawerRef.current = drawerOpen;

  // L'adresse fait foi : on resynchronise le brouillon quand elle change (navigation, « effacer »).
  const serverKey = filtersToSearchParams(filters).toString();
  useEffect(() => {
    draftRef.current = filters;
    setDraft(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverKey]);

  const navigate = useCallback(
    (next: Filters) => {
      startTransition(() => {
        router.replace(catalogueHref(next, { page: 1 }), { scroll: false });
      });
    },
    [router],
  );

  useEffect(() => {
    setApply(drawerOpen ? () => navigate(draftRef.current) : null);
    return () => setApply(null);
  }, [drawerOpen, navigate, setApply]);

  function update(patch: Partial<Filters>) {
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setDraft(next);
    if (drawerRef.current) setDraftFilters(next);
    else navigate(next);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const num = (name: string) => {
      const raw = String(data.get(name) ?? "").trim();
      return /^\d{1,10}$/.test(raw) ? Number(raw) : undefined;
    };
    const next = { ...draftRef.current, minPrice: num("minPrice"), maxPrice: num("maxPrice") };
    draftRef.current = next;
    setDraft(next);
    navigate(next);
  }

  const toggleOne = (key: "category" | "price", value: string) =>
    update({ [key]: draft[key] === value ? undefined : value } as Partial<Filters>);
  const toggleMany = (key: "level" | "language", value: string) =>
    update({ [key]: toggleValue(draft[key], value) } as Partial<Filters>);

  const categories: Option[] = facets.categories.map((f) => ({
    key: f.value,
    label: categoryName(copy, f.value),
    count: f.count,
    checked: draft.category === f.value,
    name: "category",
    onToggle: () => toggleOne("category", f.value),
  }));
  const levels: Option[] = facets.levels.map((f) => ({
    key: f.value,
    label: copy.levels[f.value] ?? f.value,
    count: f.count,
    checked: draft.level?.includes(f.value) ?? false,
    name: "level",
    onToggle: () => toggleMany("level", f.value),
  }));
  const languages: Option[] = facets.languages.map((f) => ({
    key: f.value,
    label: isLocale(f.value) ? LOCALE_NAMES[f.value] : f.value.toUpperCase(),
    count: f.count,
    checked: draft.language?.includes(f.value) ?? false,
    name: "language",
    onToggle: () => toggleMany("language", f.value),
  }));
  const prices: Option[] = (["free", "paid"] as const).map((value) => ({
    key: value,
    label: value === "free" ? t.priceFree : t.pricePaid,
    count: facets.prices?.find((f) => f.value === value)?.count,
    checked: draft.price === value,
    name: "price",
    onToggle: () => toggleOne("price", value),
  }));

  return (
    <form
      action="/courses"
      method="get"
      onSubmit={onSubmit}
      role="group"
      aria-label={t.title}
      aria-busy={pending}
      className={cn("flex flex-col transition-opacity motion-reduce:transition-none", pending && "opacity-70")}
    >
      {filters.q && <input type="hidden" name="q" value={filters.q} />}
      {filters.sort !== "recent" && <input type="hidden" name="sort" value={filters.sort} />}
      {hasActiveFilters(filters) && (
        <Link
          href={catalogueHref({ sort: filters.sort, page: 1, q: filters.q })}
          scroll={false}
          className="flex min-h-[44px] items-center text-sm font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {copy.shell.clearFilters}
        </Link>
      )}
      {categories.length > 0 && (
        <Section title={copy.catalogue.categoryLabel}>
          <OptionList options={categories} />
        </Section>
      )}
      {levels.length > 0 && (
        <Section title={t.level}>
          <OptionList options={levels} />
        </Section>
      )}
      {languages.length > 0 && (
        <Section title={t.language}>
          <OptionList options={languages} />
        </Section>
      )}
      <Section title={t.price}>
        <OptionList options={prices} />
      </Section>
      <Section title={copy.shell.priceRange}>
        <div className="grid grid-cols-2 gap-2 pb-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="f-min" className="text-xs text-subtle">
              {t.minPrice}
            </label>
            <input id="f-min" type="number" name="minPrice" min={0} inputMode="numeric" placeholder={copy.placeholders.minPrice} defaultValue={filters.minPrice ?? ""} key={`min-${serverKey}`} className={fieldClass} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-max" className="text-xs text-subtle">
              {t.maxPrice}
            </label>
            <input id="f-max" type="number" name="maxPrice" min={0} inputMode="numeric" placeholder={copy.placeholders.maxPrice} defaultValue={filters.maxPrice ?? ""} key={`max-${serverKey}`} className={fieldClass} />
          </div>
          <button
            type="submit"
            className="col-span-2 min-h-[44px] rounded-md border border-ink px-4 text-sm font-bold hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t.apply}
          </button>
        </div>
      </Section>
    </form>
  );
}
