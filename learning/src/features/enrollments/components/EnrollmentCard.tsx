"use client";

import { Award, Play } from "lucide-react";
import Link from "next/link";

import { useCourse } from "../hooks/useEnrollments";
import { cardAction, cardHref, resumeLessonHref } from "../lib/my-learning";
import { isAccessGranting } from "../schemas/enrollment.schema";
import type { Enrollment } from "../schemas/enrollment.schema";

import { EnrollmentStatusBadge } from "./EnrollmentStatusBadge";

import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseCover } from "@/features/catalogue/components/CourseCover";
import { useCopy } from "@/lib/i18n/client";

function CardFooter({ enrollment, progress }: { enrollment: Enrollment; progress: number | null }) {
  const copy = useCopy();
  const t = copy.learning.library;
  if (!isAccessGranting(enrollment.status)) return <p className="text-sm text-subtle">{copy.statusHelp[enrollment.status]}</p>;
  const label = copy.vitrine.dashboard.progressLabel(progress ?? 0);
  const completed = enrollment.status === "COMPLETED";
  const total = enrollment.totalLessons ?? 0;
  const lessons = total > 0 ? t.lessonsOf(Math.min(enrollment.completedLessons ?? 0, total), total) : null;
  return (
    <div className="flex flex-col gap-1.5">
      {progress !== null && <Progress value={progress} label={label} className="h-1" />}
      <div className="flex items-center justify-between gap-2 text-xs text-subtle">
        {progress !== null ? <span>{completed ? t.courseCompleted : (lessons ? `${label} · ${lessons}` : label)}</span> : <span />}
        {completed && (
          <Link
            href="/certificates"
            className="relative z-10 flex min-h-[44px] items-center gap-1 font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            {t.viewCertificate}
          </Link>
        )}
      </div>
    </div>
  );
}

/** Carte de cours « Mon apprentissage » : vignette 16:9 + lecture au survol, titre sur 2 lignes, progression fine. */
export function EnrollmentCard({ enrollment, progress }: { enrollment: Enrollment; progress: number | null }) {
  const copy = useCopy();
  const t = copy.learning.library;
  // Le backend renvoie titre et couverture : repli (appel dédié) seulement s'ils manquent.
  const course = useCourse(enrollment.courseTitle ? "" : enrollment.courseId);
  const title = enrollment.courseTitle ?? course.data?.title ?? (course.isError ? copy.learning.courseUnavailable : null);
  const action = cardAction(enrollment, progress);
  const resumable = resumeLessonHref(enrollment) !== null && enrollment.status === "ACTIVE";
  const actionLabel = resumable ? copy.learning.resume : action === "open" ? copy.learning.open : t[action];
  const granted = isAccessGranting(enrollment.status);

  return (
    <li className="group relative flex flex-col gap-2 rounded-md focus-within:ring-2 focus-within:ring-primary">
      <div className="relative overflow-hidden rounded-md border border-line">
        <CourseCover
          src={enrollment.courseCoverImageUrl ?? course.data?.coverImageUrl}
          alt=""
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 100vw"
        />
        {granted && (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-slate-900/50 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-900">
              <Play className="h-6 w-6 fill-current rtl:-scale-x-100" />
            </span>
          </span>
        )}
      </div>
      {!granted && (
        <div>
          <EnrollmentStatusBadge status={enrollment.status} />
        </div>
      )}
      {title ? (
        <h2 className="line-clamp-2 text-base font-bold leading-snug">
          <Link
            href={cardHref(enrollment)}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            aria-label={`${actionLabel} : ${title}`}
          >
            {title}
          </Link>
        </h2>
      ) : (
        <Skeleton className="h-6 w-2/3" />
      )}
      <CardFooter enrollment={enrollment} progress={progress} />
      <p className="text-sm font-semibold text-primary">{actionLabel}</p>
    </li>
  );
}
