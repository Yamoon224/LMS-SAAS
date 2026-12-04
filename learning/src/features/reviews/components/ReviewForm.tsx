"use client";

import { Star } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { useMyReview, useReviewActions } from "../hooks/useReviews";
import { MAX_COMMENT_LENGTH } from "../schemas/review.schema";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toaster";
import { useMyEnrollments } from "@/features/enrollments/hooks/useEnrollments";
import { isAccessGranting } from "@/features/enrollments/schemas/enrollment.schema";
import { errorDetail } from "@/lib/api-client";
import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

interface ReviewFormProps {
  courseId: string;
  /** Faux pour un visiteur non connecté : le formulaire n'est alors pas rendu. */
  authenticated?: boolean;
}

/**
 * Formulaire d'avis (note 1-5 + commentaire facultatif), visible uniquement pour un apprenant dont l'inscription
 * donne accès au contenu. Pré-rempli avec son avis existant (modification, suppression).
 * Les étoiles sont des boutons radio natifs : flèches, Tab et Espace fonctionnent au clavier.
 */
export function ReviewForm({ courseId, authenticated = true }: ReviewFormProps) {
  const enrollments = useMyEnrollments(authenticated);
  const enrolled = Boolean(
    enrollments.data?.some((e) => e.courseId === courseId && isAccessGranting(e.status)),
  );

  if (!authenticated) return null;
  if (enrollments.isLoading) return <Skeleton className="h-40 w-full" />;
  if (!enrolled) return null;
  return <ReviewFormBody courseId={courseId} />;
}

function ReviewFormBody({ courseId }: { courseId: string }) {
  const copy = useCopy();
  const t = copy.reviews;
  const groupName = useId();
  const commentId = useId();
  const mine = useMyReview(courseId, true);
  const { save, remove } = useReviewActions(courseId);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [missingRating, setMissingRating] = useState(false);

  const existing = mine.data ?? null;
  useEffect(() => {
    if (existing) {
      setRating(existing.rating);
      setComment(existing.comment ?? "");
    }
  }, [existing]);

  if (mine.isLoading) return <Skeleton className="h-40 w-full" />;

  const pending = save.isPending || remove.isPending;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (rating < 1) {
      setMissingRating(true);
      return;
    }
    save.mutate(
      { rating, comment },
      {
        onSuccess: () => toast.success(t.saved),
        onError: (error) => toast.error(errorDetail(error) ?? t.saveFailed),
      },
    );
  }

  function handleRemove() {
    remove.mutate(undefined, {
      onSuccess: () => {
        setRating(0);
        setComment("");
        toast.success(t.removed);
      },
      onError: (error) => toast.error(errorDetail(error) ?? t.removeFailed),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-md border border-line bg-card p-5" noValidate>
      <h3 className="text-lg font-bold text-ink">{existing ? t.formTitleEdit : t.formTitle}</h3>

      <fieldset className="flex flex-col gap-2" disabled={pending}>
        <legend className="mb-1 text-sm font-semibold text-ink">{t.legend}</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="cursor-pointer rounded p-1 focus-within:ring-2 focus-within:ring-primary"
              title={t.star(n)}
            >
              <input
                type="radio"
                name={groupName}
                value={n}
                checked={rating === n}
                onChange={() => {
                  setRating(n);
                  setMissingRating(false);
                }}
                className="sr-only"
                aria-label={t.star(n)}
              />
              <Star
                aria-hidden="true"
                className={cn(
                  "h-7 w-7 transition-colors",
                  n <= rating ? "fill-amber-400 text-amber-400" : "text-subtle/60",
                )}
              />
            </label>
          ))}
        </div>
        {missingRating && (
          <p role="alert" className="text-sm text-red-700">
            {t.ratingRequired}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={commentId} className="text-sm font-semibold text-ink">
          {t.commentLabel}
        </label>
        <textarea
          id={commentId}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={MAX_COMMENT_LENGTH}
          rows={4}
          disabled={pending}
          aria-describedby={`${commentId}-hint`}
          className="min-h-[96px] w-full rounded-md border border-line bg-card px-3 py-2 text-base text-ink shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 sm:text-sm"
        />
        <p id={`${commentId}-hint`} className="flex justify-between gap-2 text-xs text-subtle">
          <span>{t.commentHint}</span>
          <span>{t.counter(comment.length, MAX_COMMENT_LENGTH)}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {save.isPending && <Spinner />}
          {save.isPending ? t.saving : existing ? t.update : t.submit}
        </Button>
        {existing && (
          <Button type="button" variant="outline" disabled={pending} onClick={handleRemove}>
            {remove.isPending && <Spinner />}
            {remove.isPending ? t.removing : t.remove}
          </Button>
        )}
      </div>
    </form>
  );
}
