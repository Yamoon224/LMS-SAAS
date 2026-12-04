import { Building2, Clock, Languages, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { RowActions } from "@/components/ui/row-actions";
import {
  COURSE_STATUS_LABELS,
  COURSE_TYPE_LABELS,
} from "@/features/supervision/schemas/supervision.schema";
import type { SupervisedCourse } from "@/features/supervision/schemas/supervision.schema";
import { formatAmount } from "@/lib/format";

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

function statusVariant(status: SupervisedCourse["status"]): "success" | "warning" | "outline" | "secondary" {
  if (status === "PUBLISHED") return "success";
  if (status === "HIDDEN") return "warning";
  if (status === "ARCHIVED") return "outline";
  return "secondary";
}

/** Carte de formation de la supervision : l'entreprise (tenant) est mentionnée et reliée à sa fiche. */
export function CourseCard({ course }: { course: SupervisedCourse }) {
  const hue = hueOf(course.title);
  return (
    <li className="relative flex flex-col gap-2 rounded-md border border-border bg-surface p-3 shadow-card">
      <div
        aria-hidden="true"
        className="flex aspect-video w-full items-center justify-center rounded-md border border-border text-3xl font-bold tracking-wide text-white"
        style={{ backgroundImage: `linear-gradient(135deg, hsl(${hue} 55% 32%), hsl(${(hue + 40) % 360} 60% 22%))` }}
      >
        {initialsOf(course.title)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={statusVariant(course.status)}>{COURSE_STATUS_LABELS[course.status]}</Badge>
        <span className="text-xs text-muted-foreground">{COURSE_TYPE_LABELS[course.type]}</span>
      </div>
      <h3 className="line-clamp-2 break-words text-base font-semibold leading-snug">{course.title}</h3>
      <Link
        href={`/tenants/${course.tenantId}`}
        className="inline-flex w-fit max-w-full items-center gap-1 rounded text-sm text-muted-foreground hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{course.tenantName}</span>
      </Link>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1">
          <Users className="h-3 w-3" aria-hidden="true" />
          {course.enrollmentsCount} inscrit{course.enrollmentsCount > 1 ? "s" : ""}
        </li>
        {course.locales.length > 0 && (
          <li className="flex items-center gap-1 uppercase">
            <Languages className="h-3 w-3" aria-hidden="true" />
            {course.locales.join(" · ")}
          </li>
        )}
        <li className="flex items-center gap-1">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {course.createdAt.toLocaleDateString("fr-FR")}
        </li>
      </ul>
      <p className="mt-auto pt-1 text-base font-bold">{course.price === 0 ? "Gratuit" : formatAmount(course.price, course.currency)}</p>
      <div className="absolute end-5 top-5 rounded-md bg-surface/90 shadow-card">
        <RowActions label={`Actions pour ${course.title}`}>
          <DropdownMenuItem asChild>
            <Link href={`/tenants/${course.tenantId}`}>
              <Building2 /> Voir l&apos;entreprise
            </Link>
          </DropdownMenuItem>
        </RowActions>
      </div>
    </li>
  );
}
