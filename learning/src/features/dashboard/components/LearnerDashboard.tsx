"use client";

import { Award, Bell, CalendarClock, PlayCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useDashboard } from "../hooks/useDashboard";
import type { Dashboard } from "../schemas/dashboard.schema";


import { ErrorState } from "@/components/feedback/states";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseCover } from "@/features/catalogue/components/CourseCover";
import { useCertificate } from "@/features/certificates/hooks/useCertificate";
import { useMyEnrollments } from "@/features/enrollments/hooks/useEnrollments";
import { latestInProgress, resumeLessonHref } from "@/features/enrollments/lib/my-learning";
import type { Enrollment } from "@/features/enrollments/schemas/enrollment.schema";
import { SessionJoinActions } from "@/features/live-sessions/components/SessionJoinActions";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { formatDate, formatDateTime } from "@/lib/format";
import { useCopy, useLocale } from "@/lib/i18n/client";

const RECENT_CERTIFICATES = 3;

function Panel({ id, title, action, children }: { id: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3 rounded-md border border-line bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** « Continuez votre apprentissage » : le dernier cours en grand, lecture en un clic. */
function ContinueHero({ item, enrollment }: { item: Dashboard["inProgress"][number]; enrollment?: Enrollment }) {
  const copy = useCopy();
  const lessonHref = enrollment ? resumeLessonHref(enrollment) : null;
  const total = enrollment?.totalLessons ?? 0;
  const lessons = total > 0 ? copy.learning.library.lessonsOf(Math.min(enrollment?.completedLessons ?? 0, total), total) : null;
  const label = copy.vitrine.dashboard.progressLabel(item.progressPercent);
  return (
    <section aria-labelledby="dash-continue" className="flex flex-col gap-3">
      <h2 id="dash-continue" className="font-display text-xl font-bold">
        {copy.learning.library.continueLearning}
      </h2>
      <div className="group relative flex flex-col overflow-hidden rounded-md border border-line bg-card shadow-card sm:flex-row">
        <CourseCover
          src={item.courseCoverImageUrl}
          alt=""
          sizes="(min-width: 640px) 320px, 100vw"
          className="sm:aspect-auto sm:w-80 sm:shrink-0"
        />
        <div className="flex flex-1 flex-col justify-center gap-3 p-4 sm:p-6">
          <h3 className="line-clamp-2 text-lg font-bold leading-snug sm:text-xl">
            <Link
              href={lessonHref ?? `/my-learning/${item.enrollmentId}/learn`}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {item.courseTitle ?? copy.learning.courseUnavailable}
            </Link>
          </h3>
          <div className="flex flex-col gap-1.5">
            <Progress value={item.progressPercent} label={label} className="h-1" />
            <p className="text-xs text-subtle">{lessons ? `${label} · ${lessons}` : label}</p>
          </div>
          <span className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">
            <PlayCircle className="h-5 w-5" aria-hidden="true" />
            {copy.learning.library.continue}
          </span>
        </div>
      </div>
    </section>
  );
}

/** Sessions live à venir : liste compacte. */
function Sessions({ items }: { items: Dashboard["upcomingSessions"] }) {
  const copy = useCopy();
  const locale = useLocale();
  return (
    <ul className="flex flex-col divide-y divide-line">
      {items.map((session) => (
        <li key={session.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{session.title}</p>
            <p className="flex items-center gap-1.5 text-xs text-subtle">
              <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {formatDateTime(session.startAt, locale)} · {copy.live.minutes(session.durationMinutes)}
                {session.courseTitle ? ` · ${session.courseTitle}` : ""}
              </span>
            </p>
          </div>
          <SessionJoinActions session={session} />
        </li>
      ))}
    </ul>
  );
}

function RecentCertificate({ enrollmentId, title }: { enrollmentId: string; title: string }) {
  const locale = useLocale();
  const certificate = useCertificate(enrollmentId, true);
  if (certificate.isLoading) return <Skeleton className="h-8" />;
  if (!certificate.data) return null;
  return (
    <li className="flex items-center gap-3 text-sm">
      <Award className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
      <span className="shrink-0 text-xs text-subtle">{formatDate(certificate.data.issuedAt, locale)}</span>
    </li>
  );
}

function Notifications() {
  const copy = useCopy();
  const { data, isLoading } = useNotifications();
  if (isLoading) return <Skeleton className="h-8" />;
  const unread = (data ?? []).filter((notification) => !notification.readAt);
  if (unread.length === 0) return <p className="text-sm text-subtle">{copy.vitrine.dashboard.noUnread}</p>;
  return (
    <p className="flex items-center gap-2 text-sm font-medium">
      <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
      {copy.vitrine.dashboard.unreadCount(unread.length)}
    </p>
  );
}

function SeeAll({ href }: { href: string }) {
  const copy = useCopy();
  return (
    <Link href={href} className="flex min-h-[44px] items-center text-xs font-medium text-primary hover:underline">
      {copy.vitrine.dashboard.seeAll}
    </Link>
  );
}

/** Tableau de bord : dernier cours en grand, sessions à venir en liste compacte, puis certificats et notifications. */
export function LearnerDashboard() {
  const copy = useCopy();
  const t = copy.vitrine.dashboard;
  const params = useSearchParams();
  const { data, isLoading, isError, error, refetch } = useDashboard();
  const enrollments = useMyEnrollments();

  // Vue filtrée ou recherchée : seule la grille de cours est utile.
  if (["q", "filter", "sort"].some((key) => params.has(key))) return null;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4" role="status" aria-label={copy.common.loading}>
        <Skeleton className="h-40" />
        <Skeleton className="h-24" />
      </div>
    );
  }
  if (isError || !data) {
    return <ErrorState title={t.errorTitle} detail={error instanceof Error ? error.message : undefined} onRetry={() => void refetch()} />;
  }

  const recent = data.completed.slice(0, RECENT_CERTIFICATES);
  const latest = latestInProgress(data.inProgress, enrollments.data);
  return (
    <div className="flex flex-col gap-6">
      {latest && <ContinueHero item={latest} enrollment={enrollments.data?.find((e) => e.id === latest.enrollmentId)} />}
      {data.upcomingSessions.length > 0 && (
        <Panel id="dash-sessions" title={t.upcomingSessions}>
          <Sessions items={data.upcomingSessions} />
        </Panel>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel id="dash-certificates" title={t.recentCertificates} action={<SeeAll href="/certificates" />}>
          {recent.length === 0 ? (
            <p className="text-sm text-subtle">{t.noCertificates}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {recent.map((item) => (
                <RecentCertificate key={item.enrollmentId} enrollmentId={item.enrollmentId} title={item.courseTitle ?? copy.learning.courseUnavailable} />
              ))}
            </ul>
          )}
        </Panel>
        <Panel id="dash-notifications" title={t.unreadNotifications} action={<SeeAll href="/notifications" />}>
          <Notifications />
        </Panel>
      </div>
    </div>
  );
}
