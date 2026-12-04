"use client";

import { MessageSquare, Star, Trash2 } from "lucide-react";
import { useState } from "react";

import { useCourseReviews, useDeleteCourseReview } from "../hooks/useCourseReviews";
import type { ReviewItem } from "../schemas/review.schema";

import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/ui/page-header";
import { RowActions } from "@/components/ui/row-actions";
import { formatDateTime } from "@/lib/format";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span className="inline-flex" role="img" aria-label={`${rating} sur 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`}
          />
        ))}
      </span>
      <span className="text-muted-foreground text-xs" aria-hidden="true">
        {rating}/5
      </span>
    </span>
  );
}

/** Modération des avis d'une formation : liste et suppression (tracée dans le journal d'audit). */
export function CourseReviewsPage({ courseId }: { courseId: string }) {
  const { data, isLoading, isError, error, refetch } = useCourseReviews(courseId);
  const { mutate, isPending } = useDeleteCourseReview(courseId);
  const [target, setTarget] = useState<ReviewItem | null>(null);

  const columns: DataTableColumn<ReviewItem>[] = [
    {
      id: "author",
      header: "Auteur",
      accessor: (review) => review.author,
      cell: (review) => <span className="font-medium">{review.author}</span>,
      hideable: false,
      mobile: "primary",
    },
    {
      id: "rating",
      header: "Note",
      accessor: (review) => review.rating,
      exportValue: (review) => review.rating,
      cell: (review) => <Stars rating={review.rating} />,
    },
    {
      id: "comment",
      header: "Commentaire",
      accessor: (review) => review.comment ?? "",
      sortable: false,
      cell: (review) =>
        review.comment ? (
          <span className="block max-w-xl break-words whitespace-pre-line">{review.comment}</span>
        ) : (
          <span className="text-muted-foreground">-</span>
        ),
    },
    {
      id: "createdAt",
      header: "Date",
      accessor: (review) => review.createdAt,
      cell: (review) => (
        <span className="text-muted-foreground whitespace-nowrap">{formatDateTime(review.createdAt)}</span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Avis des apprenants"
        description="Consultez les avis laissés sur cette formation et supprimez ceux qui ne respectent pas vos règles de modération."
      />
      <DataTable
        data={data ?? []}
        columns={columns}
        getRowId={(review) => review.id}
        isLoading={isLoading}
        error={isError ? error : undefined}
        onRetry={() => void refetch()}
        title="avis-formation"
        stateKey="course-reviews"
        searchPlaceholder="Rechercher un avis…"
        initialSort={{ columnId: "createdAt", direction: "desc" }}
        rowActions={(review) => (
          <RowActions label={`Actions pour l'avis de ${review.author}`}>
            <DropdownMenuItem destructive onSelect={() => setTarget(review)}>
              <Trash2 /> Supprimer l&apos;avis
            </DropdownMenuItem>
          </RowActions>
        )}
        emptyState={<EmptyState icon={MessageSquare} message="Aucun avis pour cette formation." />}
      />
      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => !open && setTarget(null)}
        title="Supprimer cet avis ?"
        description={`L'avis de ${target?.author ?? ""} sera définitivement supprimé. Cette action est tracée dans le journal d'audit.`}
        confirmLabel="Supprimer l'avis"
        isPending={isPending}
        onConfirm={() => {
          if (!target) return;
          mutate(target.id, { onSettled: () => setTarget(null) });
        }}
      />
    </div>
  );
}
