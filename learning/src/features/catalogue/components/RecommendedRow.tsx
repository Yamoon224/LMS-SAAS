import type { CatalogueCourse } from "../schemas/course.schema";

import { CAROUSEL_ITEM_CLASS, CourseCard } from "./CourseCard";
import { CourseCarousel } from "./CourseCarousel";

/** « Que apprendre ensuite » > « Recommandé pour vous » : cartes compactes du catalogue. */
export function RecommendedRow({
  title,
  subtitle,
  items,
  seeAll,
}: {
  title: string;
  subtitle: string;
  items: CatalogueCourse[];
  seeAll: { href: string; label: string };
}) {
  return (
    <CourseCarousel title={title} subtitle={subtitle} seeAll={seeAll}>
      {items.map((course, index) => (
        <CourseCard key={course.id} course={course} priority={index < 4} className={CAROUSEL_ITEM_CLASS} />
      ))}
    </CourseCarousel>
  );
}
