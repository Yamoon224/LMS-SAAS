"use client";

import type { CatalogueCourse } from "../schemas/course.schema";

import { Badge } from "@/components/ui/badge";
import { useCopy } from "@/lib/i18n/client";

/** Pastilles d'une formation : Bestseller, Nouveau (données de l'API) et Certifiante. */
export function CourseBadges({ course }: { course: Pick<CatalogueCourse, "type" | "badges"> }) {
  const copy = useCopy();
  const bestseller = course.badges?.includes("BESTSELLER") ?? false;
  const isNew = course.badges?.includes("NEW") ?? false;
  const certified = course.type === "CERTIFYING";
  if (!bestseller && !isNew && !certified) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {bestseller && <Badge variant="warning">{copy.shell.badgeBestseller}</Badge>}
      {isNew && <Badge variant="success">{copy.shell.badgeNew}</Badge>}
      {certified && <Badge variant="default">{copy.shell.certifiedBadge}</Badge>}
    </div>
  );
}
