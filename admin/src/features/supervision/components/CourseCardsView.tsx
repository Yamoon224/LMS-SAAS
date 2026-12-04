"use client";

import { BookOpen, LayoutGrid, SearchX, Table2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { CourseCard } from "./CourseCard";

import { DataTablePagination } from "@/components/data-table/DataTablePagination";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorBanner } from "@/components/feedback/ErrorBanner";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { COURSE_STATUS_LABELS } from "@/features/supervision/schemas/supervision.schema";
import type { SupervisedCourse } from "@/features/supervision/schemas/supervision.schema";
import { cn } from "@/lib/utils";

export type CoursesView = "cards" | "table";
const VIEW_STORAGE_KEY = "admin-courses-view";
const PAGE_SIZE_OPTIONS = [12, 24, 48, 96];

/** Vue par défaut : cartes ; le choix est mémorisé dans le navigateur. */
export function useCoursesView(): [CoursesView, (view: CoursesView) => void] {
  const [view, setViewState] = useState<CoursesView>("cards");
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
      if (stored === "cards" || stored === "table") setViewState(stored);
    } catch {
      /* stockage indisponible : on garde la vue par défaut */
    }
  }, []);
  const setView = (next: CoursesView) => {
    setViewState(next);
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      /* ignoré */
    }
  };
  return [view, setView];
}

export function CoursesViewToggle({ value, onChange }: { value: CoursesView; onChange: (view: CoursesView) => void }) {
  const options = [
    { id: "cards" as const, label: "Cartes", Icon: LayoutGrid },
    { id: "table" as const, label: "Tableau", Icon: Table2 },
  ];
  return (
    <div role="group" aria-label="Mode d'affichage" className="inline-flex rounded-md border border-border bg-surface p-0.5">
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 rounded px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === id ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}

const GRID_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";
const SELECT_CLASS =
  "h-11 rounded-md border border-border bg-surface px-3 text-base shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 sm:h-9 sm:text-sm";

type SortKey = "recent" | "enrollments" | "title" | "price-asc" | "price-desc";

interface CourseCardsViewProps {
  courses: SupervisedCourse[] | undefined;
  isLoading: boolean;
  error?: unknown;
  onRetry: () => void;
}

export function CourseCardsView({ courses, isLoading, error, onRetry }: CourseCardsViewProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0] ?? 12);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = (courses ?? []).filter(
      (course) =>
        (status === "all" || course.status === status) &&
        (!term || `${course.title} ${course.tenantName}`.toLowerCase().includes(term)),
    );
    const compare: Record<SortKey, (a: SupervisedCourse, b: SupervisedCourse) => number> = {
      recent: (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      enrollments: (a, b) => b.enrollmentsCount - a.enrollmentsCount,
      title: (a, b) => a.title.localeCompare(b.title, "fr"),
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
    };
    return [...list].sort(compare[sort]);
  }, [courses, search, status, sort]);

  if (error) return <ErrorBanner title="Impossible de charger les formations." error={error} onRetry={onRetry} />;

  if (isLoading) {
    return (
      <ul className={GRID_CLASS} role="status" aria-label="Chargement">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index} className="flex flex-col gap-2 rounded-md border border-border bg-surface p-3">
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-1/4" />
          </li>
        ))}
      </ul>
    );
  }

  if (!courses || courses.length === 0) {
    return <EmptyState icon={BookOpen} message="Aucune formation." />;
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const shown = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Rechercher une formation ou une entreprise…"
          aria-label="Rechercher une formation"
          containerClassName="sm:max-w-sm"
        />
        <select
          aria-label="Filtrer par statut"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className={SELECT_CLASS}
        >
          <option value="all">Tous les statuts</option>
          {(Object.keys(COURSE_STATUS_LABELS) as SupervisedCourse["status"][]).map((option) => (
            <option key={option} value={option}>
              {COURSE_STATUS_LABELS[option]}
            </option>
          ))}
        </select>
        <select aria-label="Trier par" value={sort} onChange={(event) => {
            setSort(event.target.value as SortKey);
            setPage(1);
          }} className={SELECT_CLASS}>
                    <option value="recent">Plus récentes</option>
          <option value="enrollments">Plus d'inscrits</option>
          <option value="title">Titre (A-Z)</option>
          <option value="price-asc">Prix croissant</option>
          <option value="price-desc">Prix décroissant</option>
        </select>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} formation{filtered.length > 1 ? "s" : ""}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          message="Aucune formation ne correspond à votre recherche."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearch("");
                setStatus("all");
                setPage(1);
              }}
            >
              Réinitialiser les filtres
            </Button>
          }
        />
      ) : (
        <ul className={GRID_CLASS}>
          {shown.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </ul>
      )}

      {filtered.length > 0 && (
        <DataTablePagination
          page={currentPage}
          pageSize={pageSize}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          total={filtered.length}
          unfilteredTotal={courses?.length ?? filtered.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      )}
    </div>
  );
}
