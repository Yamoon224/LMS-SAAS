import { Award, BarChart3, ChevronRight, Languages } from "lucide-react";
import Link from "next/link";

import type { CourseDetail } from "../../schemas/course.schema";

import { InstructorAvatar } from "./InstructorAvatar";

import { StarRating } from "@/features/reviews/components/StarRating";
import { LOCALE_NAMES, isLocale } from "@/lib/i18n/locales";
import type { Copy } from "@/lib/i18n/types";

function Breadcrumb({ course, copy }: { course: CourseDetail; copy: Copy }) {
  const linkClass = "inline-flex min-h-[44px] items-center font-medium text-white/90 underline-offset-4 hover:text-white hover:underline sm:min-h-[28px]";
  return (
    <nav aria-label={copy.vitrine.landing.breadcrumb}>
      <ol className="flex flex-wrap items-center gap-x-1 text-sm">
        <li>
          <Link href="/courses" className={linkClass}>
            {copy.catalogue.title}
          </Link>
        </li>
        {course.category && (
          <li className="flex items-center gap-1">
            <ChevronRight className="h-4 w-4 text-white/60 rtl:rotate-180" aria-hidden="true" />
            <Link href={`/courses?category=${encodeURIComponent(course.category)}`} className={linkClass}>
              {categoryName(copy, course.category)}
            </Link>
          </li>
        )}
      </ol>
    </nav>
  );
}

function languageName(code: string): string {
  return isLocale(code) ? LOCALE_NAMES[code] : code.toUpperCase();
}

/** Note moyenne (étoiles + nombre d'avis) et nombre d'étudiants : chaque élément n'apparaît que si la donnée existe. */
function HeroSocialProof({ course, copy }: { course: CourseDetail; copy: Copy }) {
  const rated = course.ratingAverage != null && (course.ratingCount ?? 0) > 0;
  const students = course.studentCount ?? 0;
  if (!rated && students <= 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90">
      {rated && (
        <span className="flex items-center gap-2">
          <span className="font-bold text-amber-300" aria-hidden="true">
            {new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(course.ratingAverage ?? 0)}
          </span>
          <StarRating value={course.ratingAverage ?? 0} count={course.ratingCount} />
        </span>
      )}
      {students > 0 && <span>{copy.vitrine.landing.students(students)}</span>}
    </div>
  );
}

function HeroFacts({ course, copy }: { course: CourseDetail; copy: Copy }) {
  const level = course.level ? (copy.levels[course.level.toUpperCase()] ?? course.level) : null;
  const languages = course.languages.length > 0 ? course.languages : course.language ? [course.language] : [];
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90">
      {course.certifying && (
        <li className="flex items-center gap-1.5">
          <Award className="h-4 w-4" aria-hidden="true" />
          {copy.catalogue.certifying}
        </li>
      )}
      {level && (
        <li className="flex items-center gap-1.5">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{copy.course.level} : </span>
          {level}
        </li>
      )}
      {languages.length > 0 && (
        <li className="flex items-center gap-1.5">
          <Languages className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{copy.vitrine.detail.languages} : </span>
          {languages.map(languageName).join(", ")}
        </li>
      )}
    </ul>
  );
}

/**
 * Bandeau sombre pleine largeur (technique du « box-shadow » étalé + clip-path : aucun débordement
 * horizontal, valable en RTL). Texte clair sur fond `ink` (contraste AA).
 */
export function CourseHero({ course, copy }: { course: CourseDetail; copy: Copy }) {
  return (
    <header className="-mt-6 bg-ink py-8 text-white shadow-[0_0_0_100vmax_rgb(var(--ink))] [clip-path:inset(0_-100vmax)] sm:-mt-10 lg:col-start-1 lg:py-10">
      <div className="flex flex-col gap-4">
        <Breadcrumb course={course} copy={copy} />
        <h1 className="break-words font-display text-3xl font-bold tracking-tight sm:text-4xl">{course.title}</h1>
        {course.subtitle && <p className="text-lg text-white/90">{course.subtitle}</p>}
        {course.instructors.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-white/90">
            <span className="flex -space-x-2 rtl:space-x-reverse" aria-hidden="true">
              {course.instructors.slice(0, 3).map((instructor, index) => (
                <InstructorAvatar
                  key={instructor.id ?? `${index}-${instructor.name}`}
                  name={instructor.name}
                  avatarUrl={instructor.avatarUrl}
                  className="h-8 w-8 border-2 border-ink bg-white/25 text-xs"
                />
              ))}
            </span>
            <p>
              {copy.vitrine.landing.createdBy}{" "}
              {course.instructors.map((instructor, index) => (
                <span key={instructor.id ?? `${index}-${instructor.name}`}>
                  {index > 0 && ", "}
                  {instructor.id ? (
                    <Link
                      href={`/instructors/${encodeURIComponent(instructor.id)}`}
                      className="rounded-sm font-semibold text-white underline underline-offset-4 hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {instructor.name}
                    </Link>
                  ) : (
                    <span className="font-semibold text-white underline underline-offset-4">{instructor.name}</span>
                  )}
                </span>
              ))}
            </p>
          </div>
        )}
        <HeroSocialProof course={course} copy={copy} />
        <HeroFacts course={course} copy={copy} />
      </div>
    </header>
  );
}

import { categoryName } from "@/lib/i18n/category";