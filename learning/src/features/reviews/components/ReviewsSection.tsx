"use client";

import { MessageSquare } from "lucide-react";

import { useCourseReviews } from "../hooks/useReviews";
import type { ReviewItem, ReviewSummary } from "../schemas/review.schema";

import { StarRating } from "./StarRating";

import { EmptyState, ErrorState } from "@/components/feedback/states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { formatDate } from "@/lib/format";
import { useCopy, useLocale } from "@/lib/i18n/client";
import { INTL_TAGS } from "@/lib/i18n/locales";

function Breakdown({ summary }: { summary: ReviewSummary }) {
  const copy = useCopy();
  const locale = useLocale();
  const average = new Intl.NumberFormat(INTL_TAGS[locale], { maximumFractionDigits: 1 }).format(summary.average);

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
      <div className="flex flex-col items-start gap-1">
        <p className="text-5xl font-extrabold text-ink" aria-hidden="true">
          {average}
        </p>
        <StarRating value={summary.average} size="lg" />
        <p className="text-sm text-subtle">{copy.reviews.count(summary.count)}</p>
      </div>
      <ul className="flex w-full max-w-md flex-1 flex-col gap-1.5" aria-label={copy.reviews.distLabel}>
        {([5, 4, 3, 2, 1] as const).map((stars) => {
          const count = summary.distribution[String(stars) as keyof ReviewSummary["distribution"]];
          const percent = summary.count > 0 ? Math.round((count / summary.count) * 100) : 0;
          return (
            <li key={stars} className="flex items-center gap-3 text-sm" aria-label={copy.reviews.distRow(stars, count)}>
              <span className="w-14 shrink-0 text-subtle" aria-hidden="true">
                {stars} ★
              </span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <span className="block h-full rounded-full bg-amber-400" style={{ width: `${percent}%` }} />
              </span>
              <span className="w-10 shrink-0 text-end tabular-nums text-subtle" aria-hidden="true">
                {percent}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ReviewCard({ review }: { review: ReviewItem }) {
  const locale = useLocale();
  return (
    <li className="flex flex-col gap-2 border-t border-line py-5 first:border-t-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold text-ink">{review.author}</span>
        <StarRating value={review.rating} size="sm" />
        <time dateTime={review.createdAt} className="text-xs text-subtle">
          {formatDate(review.createdAt, locale)}
        </time>
      </div>
      {review.comment && <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink">{review.comment}</p>}
    </li>
  );
}

/** Résumé (moyenne, nombre, répartition par étoile) et liste paginée des avis d'une formation publiée. */
export function ReviewsSection({ courseId }: { courseId: string }) {
  const copy = useCopy();
  const query = useCourseReviews(courseId);

  let body: React.ReactNode;
  if (query.isLoading) {
    body = <Skeleton className="h-40 w-full" />;
  } else if (query.isError || !query.data) {
    body = <ErrorState title={copy.reviews.loadFailed} onRetry={() => void query.refetch()} />;
  } else {
    const pages = query.data.pages;
    const summary = pages[0]!.summary;
    const items = pages.flatMap((p) => p.items);
    body =
      summary.count === 0 ? (
        <EmptyState icon={MessageSquare} message={copy.reviews.noReviews} />
      ) : (
        <>
          <Breakdown summary={summary} />
          <ul aria-label={copy.reviews.listLabel} className="mt-2">
            {items.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </ul>
          {query.hasNextPage && (
            <Button
              type="button"
              variant="outline"
              className="self-start"
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {query.isFetchingNextPage && <Spinner />}
              {query.isFetchingNextPage ? copy.reviews.loadingMore : copy.reviews.loadMore}
            </Button>
          )}
        </>
      );
  }

  return (
    <section aria-labelledby={`reviews-title-${courseId}`} className="flex flex-col gap-4">
      <h2 id={`reviews-title-${courseId}`} className="text-2xl font-bold text-ink">
        {copy.reviews.title}
      </h2>
      {body}
    </section>
  );
}
