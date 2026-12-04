"use client";

import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";

import { CourseCardActions, formatCoursePrice } from "./CourseCard";
import { CourseCardsView, CoursesViewToggle, useCoursesView } from "./CourseCardsView";
import { CourseStatusBadge } from "./CourseStatusBadge";

import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { RowActions } from "@/components/ui/row-actions";
import { useCourses } from "@/features/courses/hooks/useCourses";
import { COURSE_STATUS_LABELS } from "@/features/courses/schemas/course.schema";
import type { CourseListItem } from "@/features/courses/schemas/course.schema";

const COLUMNS: DataTableColumn<CourseListItem>[] = [
  {
    id: "title",
    header: "Formation",
    accessor: (course) => course.title,
    cell: (course) => (
      <Link href={`/courses/${course.id}`} className="font-medium hover:underline">
        {course.title}
      </Link>
    ),
    hideable: false,
    mobile: "primary",
  },
  {
    id: "status",
    header: "Statut",
    accessor: (course) => COURSE_STATUS_LABELS[course.status],
    cell: (course) => <CourseStatusBadge status={course.status} />,
  },
  {
    id: "price",
    header: "Prix",
    accessor: (course) => course.price,
    exportValue: (course) => course.price,
    cell: (course) => <span className="text-muted-foreground">{formatCoursePrice(course.price)}</span>,
  },
];

export function CourseList() {
  const { data: courses, isLoading, isError, error, refetch } = useCourses();
  const [view, setView] = useCoursesView();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Formations"
        description="Gérez le catalogue de formations de votre entreprise."
        actions={
          <Button asChild>
            <Link href="/courses/new">
              <Plus className="h-4 w-4" />
              Nouvelle formation
            </Link>
          </Button>
        }
      />

      <div className="flex justify-end">
        <CoursesViewToggle value={view} onChange={setView} />
      </div>

      {view === "cards" ? (
        <CourseCardsView courses={courses} isLoading={isLoading} error={isError ? error : undefined} onRetry={() => void refetch()} />
      ) : (
        <DataTable
          data={courses}
          columns={COLUMNS}
          getRowId={(course) => course.id}
          isLoading={isLoading}
          error={isError ? error : undefined}
          onRetry={() => void refetch()}
          title="formations"
          stateKey="courses"
          searchPlaceholder="Rechercher une formation…"
          rowActions={(course) => (
            <RowActions label={`Actions pour ${course.title}`}>
              <CourseCardActions course={course} />
            </RowActions>
          )}
          emptyState={
            <EmptyState
              icon={BookOpen}
              message="Aucune formation pour le moment."
              action={
                <Button asChild>
                  <Link href="/courses/new">Créer ma première formation</Link>
                </Button>
              }
            />
          }
        />
      )}
    </div>
  );
}
