"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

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
    <CourseCarousel title={copy.shell.startLearning} seeAll={{ href: "/my-learning", label: copy.nav.myLearning }}>
      {active.map((enrollment) => (
        <li key={enrollment.id} className="w-[19rem] shrink-0 snap-start sm:w-[22rem]">
          <Link
            href={resumeHref(enrollment)}
            className="group flex h-full items-center gap-3 rounded-md border border-line bg-card p-2 hover:border-ink/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="relative flex aspect-video w-32 shrink-0 items-center justify-center overflow-hidden rounded bg-primary/10 text-primary">
              {enrollment.courseCoverImageUrl && (
                <Image src={enrollment.courseCoverImageUrl} alt="" fill sizes="128px" className="object-cover" />
              )}
              <span
                aria-hidden="true"
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-ink/80 text-white motion-safe:transition-transform motion-safe:group-hover:scale-110"
              >
                <Play className="h-4 w-4 fill-current rtl:-scale-x-100" />
              </span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="line-clamp-2 break-words text-sm font-bold leading-snug group-hover:text-primary">
                {enrollment.courseTitle ?? copy.nav.myLearning}
              </span>
              <EnrollmentProgress enrollment={enrollment} />
              <span className="text-xs font-semibold text-primary">
                {enrollment.lastLessonId ? copy.shell.resumeLesson : copy.vitrine.dashboard.continue}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </CourseCarousel>
  );
}
