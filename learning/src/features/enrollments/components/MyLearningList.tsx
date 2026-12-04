"use client";

import { BookOpen, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo } from "react";

import { useMyEnrollments } from "../hooks/useEnrollments";
import { applyLearningQuery, FILTERS, parseFilter, parseSort, progressOf, SORTS } from "../lib/my-learning";
import type { LearningFilter, LearningSort } from "../lib/my-learning";

import { EnrollmentCard } from "./EnrollmentCard";

import { EmptyState, ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import { useCopy, useLocale } from "@/lib/i18n/client";

const SELECT_CLASS =
  "min-h-[44px] w-full rounded-md border border-line bg-card px-3 text-base text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm";
const GRID_CLASS = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

/** Recherche, filtre et tri dans l'URL (partageables, conservés au retour arrière). */
function useListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  function set(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value === "" || value === "all" || value === "default") next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }
  return {
    q: params.get("q") ?? "",
    filter: parseFilter(params.get("filter")),
    sort: parseSort(params.get("sort")),
    set,
    reset: () => router.replace(pathname, { scroll: false }),
  };
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1 sm:w-44">
      <label htmlFor={id} className="text-xs font-semibold text-subtle">
        {label}
      </label>
      <select id={id} className={SELECT_CLASS} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface ToolbarProps {
  q: string;
  filter: LearningFilter;
  sort: LearningSort;
  count: number;
  set: (key: string, value: string) => void;
}

function Toolbar({ q, filter, sort, count, set }: ToolbarProps) {
  const copy = useCopy();
  const t = copy.learning.library;
  const id = useId();
  const filterLabels: Record<LearningFilter, string> = {
    all: t.filterAll,
    inProgress: t.filterInProgress,
    notStarted: t.filterNotStarted,
    completed: t.filterCompleted,
    pending: t.filterPending,
  };
  const sortLabels: Record<LearningSort, string> = {
    default: t.sortDefault,
    title: t.sortTitle,
    progress: t.sortProgress,
    lastAccessed: t.sortLastAccessed,
  };
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor={`${id}-q`} className="text-xs font-semibold text-subtle">
          {t.searchLabel}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
          <Input
            id={`${id}-q`}
            type="search"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            className="ps-9"
            onChange={(e) => set("q", e.target.value)}
          />
        </div>
      </div>
      <SelectField
        id={`${id}-sort`}
        label={t.sortLabel}
        value={sort}
        options={SORTS.map((s) => ({ value: s, label: sortLabels[s] }))}
        onChange={(v) => set("sort", v)}
      />
      <SelectField
        id={`${id}-filter`}
        label={t.filterLabel}
        value={filter}
        options={FILTERS.map((f) => ({ value: f, label: filterLabels[f] }))}
        onChange={(v) => set("filter", v)}
      />
      <p role="status" className="text-sm text-subtle sm:pb-3">
        {t.resultsCount(count)}
      </p>
    </div>
  );
}

function ListSkeleton() {
  const copy = useCopy();
  return (
    <ul className={GRID_CLASS} role="status" aria-label={copy.common.loading}>
      {[0, 1, 2, 3].map((i) => (
        <li key={i}>
          <Skeleton className="aspect-video" />
        </li>
      ))}
    </ul>
  );
}

export function MyLearningList() {
  const copy = useCopy();
  const locale = useLocale();
  const params = useListParams();
  const { data, isLoading, isError, error, refetch } = useMyEnrollments();
  const dashboard = useDashboard();
  const progressById = useMemo(
    () => new Map((dashboard.data?.inProgress ?? []).map((item) => [item.enrollmentId, item.progressPercent] as const)),
    [dashboard.data],
  );
  const visible = useMemo(
    () => applyLearningQuery(data ?? [], { q: params.q, filter: params.filter, sort: params.sort }, progressById, locale),
    [data, params.q, params.filter, params.sort, progressById, locale],
  );

  if (isLoading) return <ListSkeleton />;
  if (isError) {
    return (
      <ErrorState
        title={copy.learning.errorTitle}
        detail={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
      />
    );
  }
  if (!data || data.length === 0) {
    return <EmptyState icon={BookOpen} message={copy.learning.empty} action={{ href: "/courses", label: copy.learning.emptyCta }} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Toolbar q={params.q} filter={params.filter} sort={params.sort} count={visible.length} set={params.set} />
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-md border border-dashed border-line bg-card px-6 py-12 text-center">
          <p className="text-sm text-subtle">{copy.learning.library.noResults}</p>
          <Button type="button" variant="outline" onClick={params.reset}>
            {copy.learning.library.resetFilters}
          </Button>
        </div>
      ) : (
        <ul className={GRID_CLASS}>
          {visible.map((enrollment) => (
            <EnrollmentCard
              key={enrollment.id}
              enrollment={enrollment}
              progress={progressOf(enrollment, progressById)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
