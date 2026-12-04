"use client";

import { GraduationCap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { CAROUSEL_ITEM_CLASS } from "./CourseCard";
import { CourseCarousel } from "./CourseCarousel";

import { useMyEnrollments } from "@/features/enrollments/hooks/useEnrollments";
import type { Enrollment } from "@/features/enrollments/schemas/enrollment.schema";
import { useCopy } from "@/lib/i18n/client";

/** Cible du lien : dernière leçon consultée si connue, sinon la page de l'inscription. */
export function resumeHref(enrollment: Pick<Enrollment, "id" | "lastLessonId">): string {
  return enrollment.lastLessonId
    ? `/my-learning/${enrollment.id}/learn/${enrollment.lastLessonId}`
    : `/my-learning/${enrollment.id}`;
}

/** Barre de progression fine et libellé « X % terminé » (rien si la progression n'est pas fournie). */
export function EnrollmentProgress({ enrollment }: { enrollment: Pick<Enrollment, "progressPercent"> }) {
  const copy = useCopy();
  if (typeof enrollment.progressPercent !== "number") return null;
  const percent = Math.round(Math.min(100, Math.max(0, enrollment.progressPercent)));
  return (
    <span className="flex flex-col gap-1">
      <span
        role="progressbar"
        aria-label={copy.shell.courseProgressLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="block h-1 w-full overflow-hidden rounded-full bg-ink/10"
      >
        <span className="block h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </span>
      <span className="text-xs text-subtle">{copy.vitrine.dashboard.progressLabel(percent)}</span>
    </span>
  );
}

/** « Continuez votre apprentissage » : formations en cours de l'apprenant connecté (rien si aucune). */
export function ContinueLearning() {
  const copy = useCopy();
  const { data } = useMyEnrollments();
  const active = (data ?? []).filter((enrollment) => enrollment.status === "ACTIVE");
  if (active.length === 0) return null;

  return (
    <CourseCarousel title={copy.shell.keepLearning} seeAll={{ href: "/my-learning", label: copy.nav.myLearning }}>
      {active.map((enrollment) => (
        <li key={enrollment.id} className={CAROUSEL_ITEM_CLASS}>
          <Link
            href={resumeHref(enrollment)}
            className="group flex flex-col gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-md border border-line bg-primary/10 text-primary">
              {enrollment.courseCoverImageUrl ? (
                <Image src={enrollment.courseCoverImageUrl} alt="" fill sizes="260px" className="object-cover" />
              ) : (
                <GraduationCap className="h-10 w-10" aria-hidden="true" />
              )}
            </span>
            <span className="line-clamp-2 text-base font-bold leading-snug group-hover:text-primary">
              {enrollment.courseTitle ?? copy.nav.myLearning}
            </span>
            <EnrollmentProgress enrollment={enrollment} />
            <span className="text-sm font-semibold text-primary">{enrollment.lastLessonId ? copy.shell.resumeCourse : copy.vitrine.dashboard.continue}</span>
          </Link>
        </li>
      ))}
    </CourseCarousel>
  );
}
