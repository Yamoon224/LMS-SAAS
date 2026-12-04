"use client";

import { GraduationCap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { HoverMenu } from "./HoverMenu";

import { EnrollmentProgress, resumeHref } from "@/features/catalogue/components/ContinueLearning";
import { useMyEnrollments } from "@/features/enrollments/hooks/useEnrollments";
import { useCopy } from "@/lib/i18n/client";
import { CategoryName } from "@/components/CategoryName";

const itemClass =
  "flex min-h-[44px] items-center rounded-md px-3 text-sm text-ink hover:bg-ink/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/** Méga-menu « Catégories » (facettes du catalogue). */
export function CategoriesMenu({ categories }: { categories: string[] }) {
  const copy = useCopy();
  if (categories.length === 0) return null;
  return (
    <HoverMenu label={copy.shell.footerExplore} panelClassName="w-[min(40rem,90vw)]">
      <ul className="grid grid-cols-2 gap-x-2 lg:grid-cols-3">
        <li className="col-span-full border-b border-line pb-1">
          <Link href="/courses" className={`${itemClass} font-semibold`}>
            {copy.shell.allCategories}
          </Link>
        </li>
        {categories.map((category) => (
          <li key={category}>
            <Link href={`/courses?category=${encodeURIComponent(category)}`} className={itemClass}>
              <span className="truncate"><CategoryName value={category} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </HoverMenu>
  );
}

const MAX_LISTED = 4;

/** « Mon apprentissage » : menu déroulant des formations en cours (chargées à l'ouverture). */
export function MyLearningMenu() {
  const copy = useCopy();
  const [opened, setOpened] = useState(false);
  const { data, isLoading } = useMyEnrollments(opened);
  const active = (data ?? []).filter((enrollment) => enrollment.status === "ACTIVE").slice(0, MAX_LISTED);

  return (
    <HoverMenu label={copy.nav.myLearning} onOpenChange={(open) => open && setOpened(true)} panelClassName="w-[min(22rem,90vw)] end-0 start-auto">
      <div className="flex flex-col gap-1">
        {isLoading && <p className="px-3 py-2 text-sm text-subtle">{copy.common.loading}</p>}
        {!isLoading && active.length === 0 && <p className="px-3 py-2 text-sm text-subtle">{copy.shell.noEnrollments}</p>}
        <ul>
          {active.map((enrollment) => (
            <li key={enrollment.id}>
              <Link href={resumeHref(enrollment)} className="flex min-h-[44px] items-center gap-3 rounded-md p-2 hover:bg-ink/5">
                <span className="relative flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded bg-primary/10 text-primary">
                  {enrollment.courseCoverImageUrl ? (
                    <Image src={enrollment.courseCoverImageUrl} alt="" fill sizes="80px" className="object-cover" />
                  ) : (
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="line-clamp-2 text-sm font-semibold">{enrollment.courseTitle ?? copy.nav.myLearning}</span>
                  <EnrollmentProgress enrollment={enrollment} />
                  {enrollment.lastLessonId && <span className="text-xs font-semibold text-primary">{copy.shell.resumeCourse}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/my-learning" className={`${itemClass} justify-center border-t border-line font-semibold text-primary`}>
          {copy.vitrine.home.ctaMyLearning}
        </Link>
      </div>
    </HoverMenu>
  );
}
