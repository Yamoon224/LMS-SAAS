import { Clock, GraduationCap, MessageSquare, Pencil, Users } from "lucide-react";
import Link from "next/link";

import { CourseStatusBadge } from "./CourseStatusBadge";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { RowActions } from "@/components/ui/row-actions";
import type { CourseListItem } from "@/features/courses/schemas/course.schema";

export function formatCoursePrice(price: number): string {
  return price === 0 ? "Gratuit" : price.toLocaleString("fr-FR");
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest}`;
}

function initialsOf(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  return (words.slice(0, 2).map((word) => word[0]).join("") || "?").toUpperCase();
}

/** Teinte stable dérivée du titre : une même formation garde toujours la même couleur de repli. */
function hueOf(title: string): number {
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

function CourseThumbnail({ course }: { course: CourseListItem }) {
  if (course.coverImageUrl) {
    return (
      <img src={course.coverImageUrl} alt="" loading="lazy" className="aspect-video w-full rounded-md border border-border object-cover" />
    );
  }
  const hue = hueOf(course.title);
  return (
    <div
      aria-hidden="true"
      className="flex aspect-video w-full items-center justify-center rounded-md border border-border text-3xl font-bold tracking-wide text-white"
      style={{ backgroundImage: `linear-gradient(135deg, hsl(${hue} 55% 32%), hsl(${(hue + 40) % 360} 60% 22%))` }}
    >
      {initialsOf(course.title)}
    </div>
  );
}

/** Carte de formation : tout le corps est un lien vers la fiche ; le menu « ⋯ » est hors du lien. */
export function CourseCard({ course }: { course: CourseListItem }) {
  const meta = [course.level, course.estimatedDurationMinutes ? formatDuration(course.estimatedDurationMinutes) : null].filter(Boolean);
  return (
    <li className="relative">
      <Link
        href={`/courses/${course.id}`}
        className="group flex h-full flex-col gap-2 rounded-md border border-border bg-surface p-3 shadow-card transition-shadow hover:shadow-pop focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <CourseThumbnail course={course} />
        <div className="flex items-center justify-between gap-2">
          <CourseStatusBadge status={course.status} />
          {course.category && <span className="truncate text-xs text-muted-foreground">{course.category}</span>}
        </div>
        <h3 className="line-clamp-2 break-words text-base font-semibold leading-snug group-hover:text-brand">{course.title}</h3>
        {course.subtitle && <p className="line-clamp-2 break-words text-sm text-muted-foreground">{course.subtitle}</p>}
        {meta.length > 0 && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{meta.join(" · ")}</span>
          </p>
        )}
        <p className="mt-auto pt-1 text-base font-bold">{formatCoursePrice(course.price)}</p>
      </Link>
      <div className="absolute end-5 top-5 rounded-md bg-surface/90 shadow-card">
        <RowActions label={`Actions pour ${course.title}`}>
          <CourseCardActions course={course} />
        </RowActions>
      </div>
    </li>
  );
}

export function CourseCardActions({ course }: { course: CourseListItem }) {
  return (
    <>
      <DropdownMenuItem asChild>
        <Link href={`/courses/${course.id}`}>
          <GraduationCap /> Ouvrir la fiche
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link href={`/courses/${course.id}/edit`}>
          <Pencil /> Modifier
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link href={`/courses/${course.id}/learners`}>
          <Users /> Apprenants
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link href={`/courses/${course.id}/reviews`}>
          <MessageSquare /> Avis
        </Link>
      </DropdownMenuItem>
    </>
  );
}
