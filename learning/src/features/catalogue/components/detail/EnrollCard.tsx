import type { CourseDetail } from "../../schemas/course.schema";
import { CourseCover } from "../CourseCover";

import { CourseIncludes } from "./CourseIncludes";

import { EnrollPanel } from "@/features/enrollments/components/EnrollPanel";
import type { Copy } from "@/lib/i18n/types";

/** Carte d'inscription (style Udemy) : couverture, prix + bouton (EnrollPanel), « Ce cours comprend ». */
export function EnrollCard({ course, copy, authenticated }: { course: CourseDetail; copy: Copy; authenticated: boolean }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-card shadow-lift">
      <CourseCover src={course.coverImageUrl} alt="" priority sizes="(min-width: 1024px) 340px, 100vw" />
      <div className="flex flex-col gap-6 p-5">
        <EnrollPanel course={course} authenticated={authenticated} />
        <CourseIncludes course={course} copy={copy} />
      </div>
    </div>
  );
}
