"use client";

import { BarChart3, Clock, Users } from "lucide-react";

import type { CatalogueCourse } from "../schemas/course.schema";

import { StarRating } from "@/features/reviews/components/StarRating";
import { formatDuration, formatPrice } from "@/lib/format";
import { useCopy, useLocale } from "@/lib/i18n/client";
import { INTL_TAGS } from "@/lib/i18n/locales";

/** Niveau + durée sur une ligne compacte. */
export function CourseMeta({ course }: { course: Pick<CatalogueCourse, "level" | "estimatedDurationMinutes"> }) {
  const copy = useCopy();
  const duration = formatDuration(course.estimatedDurationMinutes, copy.format);
  const level = course.level ? (copy.levels[course.level.toUpperCase()] ?? course.level) : null;
  if (!duration && !level) return null;

  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle">
      {level && (
        <li className="flex items-center gap-1.5">
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          {level}
        </li>
      )}
      {duration && (
        <li className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {duration}
        </li>
      )}
    </ul>
  );
}

/** Formateur(s) : noms séparés par des virgules (rien si l'API n'en fournit pas). */
export function CourseInstructors({ course }: { course: Pick<CatalogueCourse, "instructors"> }) {
  const copy = useCopy();
  const names = (course.instructors ?? []).map((i) => i.name).filter(Boolean);
  if (names.length === 0) return null;
  return (
    <p className="truncate text-xs text-subtle">
      <span className="sr-only">{copy.shell.instructorsBy} </span>
      {names.join(", ")}
    </p>
  );
}

/** Note moyenne avec étoiles et nombre d'avis, uniquement s'il y a au moins un avis. */
export function CourseRating({ course }: { course: Pick<CatalogueCourse, "ratingAverage" | "ratingCount"> }) {
  const locale = useLocale();
  if (course.ratingAverage == null || !course.ratingCount || course.ratingCount <= 0) return null;
  const average = new Intl.NumberFormat(INTL_TAGS[locale], { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(course.ratingAverage);
  return (
    <p className="flex items-center gap-1 text-xs">
      <span aria-hidden="true" className="font-bold text-amber-900">
        {average}
      </span>
      <StarRating value={course.ratingAverage} count={course.ratingCount} size="sm" />
    </p>
  );
}

/** Nombre d'étudiants (rien si absent ou nul). */
export function CourseStudents({ course }: { course: Pick<CatalogueCourse, "studentCount"> }) {
  const copy = useCopy();
  if (!course.studentCount || course.studentCount <= 0) return null;
  return (
    <p className="flex items-center gap-1.5 text-xs text-subtle">
      <Users className="h-3.5 w-3.5" aria-hidden="true" />
      {copy.shell.studentCount(course.studentCount)}
    </p>
  );
}

/** Prix (et ancien prix barré s'il y a une remise). */
export function CoursePrice({
  course,
  large,
}: {
  course: Pick<CatalogueCourse, "price" | "compareAtPrice" | "currency">;
  large?: boolean;
}) {
  const copy = useCopy();
  const locale = useLocale();
  const hasDiscount = course.compareAtPrice != null && course.compareAtPrice > course.price;
  return (
    <p className="flex flex-wrap items-baseline gap-2">
      <span className={large ? "text-3xl font-bold" : "text-base font-bold"}>
        {formatPrice(course.price, course.currency, locale, copy.format)}
      </span>
      {hasDiscount && (
        <span className="text-sm text-subtle line-through">
          <span className="sr-only">{copy.course.oldPrice} : </span>
          {formatPrice(course.compareAtPrice as number, course.currency, locale, copy.format)}
        </span>
      )}
    </p>
  );
}
