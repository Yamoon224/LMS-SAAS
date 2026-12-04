import Link from "next/link";

import type { CatalogueCourse } from "../schemas/course.schema";

import { CourseBadges } from "./CourseBadges";
import { CourseCover } from "./CourseCover";
import { CourseInstructors, CourseMeta, CoursePrice, CourseRating } from "./CourseMeta";

import { WishlistButton } from "@/features/wishlist/components/WishlistButton";
import { cn } from "@/lib/utils";
import { CategoryName } from "@/components/CategoryName";

interface CourseCardProps {
  course: CatalogueCourse;
  priority?: boolean;
  className?: string;
}

/** Carte compacte façon Udemy (carrousels) : image 16:9, titre, formateur, note, métadonnées, prix, badges, cœur. */
export function CourseCard({ course, priority, className }: CourseCardProps) {
  return (
    <li className={cn("relative", className)}>
      <Link
        href={`/courses/${course.id}`}
        className="group flex h-full flex-col gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <CourseCover
          src={course.coverImageUrl}
          alt=""
          priority={priority}
          sizes="(min-width: 1024px) 260px, 240px"
          className="rounded-md border border-line"
        />
        <h3 className="line-clamp-2 break-words text-base font-bold leading-snug group-hover:text-primary">{course.title}</h3>
        <CourseInstructors course={course} />
        {course.category && <p className="truncate text-xs text-subtle"><CategoryName value={course.category} /></p>}
        <CourseRating course={course} />
        <CourseMeta course={course} />
        <CoursePrice course={course} />
        <CourseBadges course={course} />
      </Link>
      {/* Hors du lien (un bouton dans un lien est invalide) : superposé à la vignette. */}
      <WishlistButton courseId={course.id} variant="icon" className="absolute end-2 top-2" />
    </li>
  );
}

/** Mise en page d'une rangée de carrousel (largeur fixe, accroche au défilement). */
export const CAROUSEL_ITEM_CLASS = "w-[15rem] shrink-0 snap-start sm:w-[16rem]";
