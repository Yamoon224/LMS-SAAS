import Link from "next/link";

import type { CatalogueCourse } from "../schemas/course.schema";

import { CourseBadges } from "./CourseBadges";
import { CourseCover } from "./CourseCover";
import { CourseInstructors, CourseMeta, CoursePrice, CourseRating, CourseStudents } from "./CourseMeta";

import { WishlistButton } from "@/features/wishlist/components/WishlistButton";
import { CategoryName } from "@/components/CategoryName";

/** Résultat de recherche façon Udemy : vignette à gauche, titre, description courte, métadonnées, prix à droite. */
export function CourseRow({ course, priority }: { course: CatalogueCourse; priority?: boolean }) {
  return (
    <li className="group/row relative border-b border-line py-4 first:pt-0">
      <Link
        href={`/courses/${course.id}`}
        className="group flex gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:gap-5"
      >
        <CourseCover
          src={course.coverImageUrl}
          alt=""
          priority={priority}
          sizes="(min-width: 640px) 260px, 130px"
          className="w-[8.5rem] shrink-0 self-start rounded-md border border-line sm:w-64"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:gap-5">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <h3 className="line-clamp-2 break-words text-base font-bold leading-snug group-hover:text-primary">{course.title}</h3>
            {course.subtitle && <p className="line-clamp-2 hidden text-sm text-subtle sm:block">{course.subtitle}</p>}
            {course.category && <p className="truncate text-xs text-subtle"><CategoryName value={course.category} /></p>}
            <CourseInstructors course={course} />
            <CourseRating course={course} />
            <CourseMeta course={course} />
            <CourseStudents course={course} />
            <CourseBadges course={course} />
          </div>
          <div className="sm:text-end">
            <CoursePrice course={course} />
          </div>
        </div>
      </Link>
      {/* Hors du lien : superposé à la vignette. */}
      <WishlistButton courseId={course.id} variant="icon" className="absolute start-2 top-6 group-first/row:top-2" />
    </li>
  );
}
