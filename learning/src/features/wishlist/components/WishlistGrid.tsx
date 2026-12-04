"use client";

import Link from "next/link";

import type { WishlistCourse } from "../schemas/wishlist.schema";

import { WishlistButton } from "./WishlistButton";

import { CourseCover } from "@/features/catalogue/components/CourseCover";
import { CourseMeta, CoursePrice } from "@/features/catalogue/components/CourseMeta";
import { CategoryName } from "@/components/CategoryName";

/** Grille de cartes de formations souhaitées, chacune avec son cœur pour la retirer. */
export function WishlistGrid({ courses }: { courses: WishlistCourse[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {courses.map((course) => (
        <li key={course.id} className="relative">
          <Link
            href={`/courses/${course.id}`}
            className="group flex h-full flex-col gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <CourseCover
              src={course.coverImageUrl}
              alt=""
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 33vw, 100vw"
              className="rounded-md border border-line"
            />
            <h3 className="line-clamp-2 break-words text-base font-bold leading-snug group-hover:text-primary">
              {course.title}
            </h3>
            {course.category && <p className="truncate text-xs text-subtle"><CategoryName value={course.category} /></p>}
            <CourseMeta course={course} />
            <CoursePrice course={course} />
          </Link>
          <WishlistButton courseId={course.id} className="absolute end-2 top-2" />
        </li>
      ))}
    </ul>
  );
}
