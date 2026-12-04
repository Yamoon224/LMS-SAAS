import { CalendarClock } from "lucide-react";
import Link from "next/link";

import type { CourseDetail } from "../schemas/course.schema";

import { InstructorAvatar } from "./detail/InstructorAvatar";
import { InstructorBio } from "./detail/InstructorBio";

import { formatDateTime } from "@/lib/format";
import type { Locale } from "@/lib/i18n/locales";
import type { Copy } from "@/lib/i18n/types";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3 font-display text-xl font-bold sm:text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Prérequis : liste à puces ; rien si l'API n'en fournit pas. */
export function CourseRequirements({ course, copy }: { course: CourseDetail; copy: Copy }) {
  const items = (course.requirements ?? []).map((item) => item.trim()).filter(Boolean);
  if (items.length === 0) return null;
  return (
    <Section id="requirements" title={copy.vitrine.landing.requirementsTitle}>
      <ul className="list-disc space-y-2 ps-5 text-sm marker:text-ink">
        {items.map((item, index) => (
          <li key={`${index}-${item}`} className="break-words">
            {item}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Formateur(s) façon Udemy : avatar rond (photo, sinon initiales), nom en évidence, biographie repliable. */
export function CourseInstructors({ course, copy }: { course: CourseDetail; copy: Copy }) {
  if (course.instructors.length === 0) return null;
  return (
    <Section id="instructors" title={copy.vitrine.detail.instructors}>
      <ul className="flex flex-col gap-6">
        {course.instructors.map((instructor, index) => {
          const bio = instructor.bio?.trim();
          return (
            <li key={instructor.id ?? `${index}-${instructor.name}`} className="flex items-start gap-4">
              <InstructorAvatar name={instructor.name} avatarUrl={instructor.avatarUrl} className="h-16 w-16 text-lg sm:h-24 sm:w-24 sm:text-2xl" />
              <div className="min-w-0 flex-1">
                <p className="break-words text-base font-bold text-primary underline underline-offset-4">
                  {instructor.id ? (
                    <Link
                      href={`/instructors/${encodeURIComponent(instructor.id)}`}
                      className="rounded-sm hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {instructor.name}
                    </Link>
                  ) : (
                    instructor.name
                  )}
                </p>
                {bio && <InstructorBio text={bio} />}
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** Sessions live à venir. */
export function CourseSessions({ course, copy, locale }: { course: CourseDetail; copy: Copy; locale: Locale }) {
  if (course.upcomingSessions.length === 0) return null;
  return (
    <Section id="sessions" title={copy.vitrine.detail.sessions}>
      <ul className="flex flex-col gap-2">
        {course.upcomingSessions.map((session, index) => (
          <li key={`${index}-${session.startAt}`} className="flex items-start gap-3 rounded-md border border-line bg-card p-3 text-sm">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="font-medium">{session.title}</p>
              <p className="text-subtle">
                {formatDateTime(session.startAt, locale)} · {copy.live.minutes(session.durationMinutes)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
