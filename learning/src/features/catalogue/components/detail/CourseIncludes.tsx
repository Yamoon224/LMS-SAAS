import { Award, BarChart3, CalendarClock, Clock, Infinity as InfinityIcon, Layers, MonitorPlay } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { CourseDetail } from "../../schemas/course.schema";

import { formatDuration } from "@/lib/format";
import type { Copy } from "@/lib/i18n/types";

interface Entry {
  icon: LucideIcon;
  text: string;
}

function entries(course: CourseDetail, copy: Copy): Entry[] {
  const t = copy.vitrine.landing;
  const duration = formatDuration(course.estimatedDurationMinutes, copy.format);
  const level = course.level ? (copy.levels[course.level.toUpperCase()] ?? course.level) : null;
  const list: Array<Entry | null> = [
    duration ? { icon: Clock, text: `${copy.course.duration} : ${duration}` } : null,
    course.lessonsCount > 0 ? { icon: MonitorPlay, text: t.lessons(course.lessonsCount) } : null,
    course.modulesCount > 0 ? { icon: Layers, text: t.modules(course.modulesCount) } : null,
    level ? { icon: BarChart3, text: `${copy.course.level} : ${level}` } : null,
    course.upcomingSessions.length > 0 ? { icon: CalendarClock, text: t.liveSessions(course.upcomingSessions.length) } : null,
    {
      icon: InfinityIcon,
      text: course.accessDurationDays ? `${copy.course.access} : ${copy.course.accessDays(course.accessDurationDays)}` : t.includesAccessUnlimited,
    },
    course.certifying ? { icon: Award, text: t.includesCertificate } : null,
  ];
  return list.filter((entry): entry is Entry => entry !== null);
}

/** « Ce cours comprend : » d'après les données réelles de la fiche. */
export function CourseIncludes({ course, copy }: { course: CourseDetail; copy: Copy }) {
  return (
    <section aria-labelledby="includes-title">
      <h2 id="includes-title" className="mb-3 text-base font-bold">
        {copy.vitrine.landing.includesTitle}
      </h2>
      <ul className="flex flex-col gap-2.5 text-sm">
        {entries(course, copy).map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
            <span className="min-w-0 break-words">{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
