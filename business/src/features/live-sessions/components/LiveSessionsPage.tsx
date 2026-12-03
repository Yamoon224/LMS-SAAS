"use client";

import { Ban, CalendarPlus, ExternalLink, Link2, Radio, UserCheck } from "lucide-react";
import { useState } from "react";

import { GoogleCalendarCard } from "./GoogleCalendarCard";
import { ReplayUrlDialog } from "./ReplayUrlDialog";
import { ScheduleLiveSessionDialog } from "./ScheduleLiveSessionDialog";
import { SessionAttendanceDialog } from "./SessionAttendanceDialog";

import { DataTable } from "@/components/data-table";
import type { DataTableColumn } from "@/components/data-table";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Badge } from "@/components/ui/badge";
import type { BadgeProps } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { RowActions } from "@/components/ui/row-actions";
import { toast } from "@/components/ui/toast";
import { CourseSelect } from "@/features/courses/components/CourseSelect";
import { fetchModeratorJoinUrl } from "@/features/live-sessions/api/live-sessions.api";
import {
  useLiveSessionActions,
  useLiveSessions,
} from "@/features/live-sessions/hooks/useLiveSessions";
import {
  LIVE_SESSION_STATUS_LABELS,
  sessionIcsHref,
} from "@/features/live-sessions/schemas/live-session.schema";
import type {
  LiveSessionItem,
  LiveSessionStatus,
} from "@/features/live-sessions/schemas/live-session.schema";
import { formatDateTime } from "@/lib/format";

const STATUS_VARIANTS: Record<LiveSessionStatus, BadgeProps["variant"]> = {
  SCHEDULED: "info",
  IN_PROGRESS: "warning",
  COMPLETED: "success",
  CANCELED: "danger",
};

/** Tableau des sessions : celles d'une formation, ou (courseId vide) toutes celles du tenant. */
function CourseSessions({ courseId }: { courseId: string }) {
  const allCourses = courseId === "";
  const { data: sessions, isLoading, isError, error, refetch } = useLiveSessions(courseId);
  const { schedule, cancel, setReplay } = useLiveSessionActions(courseId);
  const [cancelTarget, setCancelTarget] = useState<{ id: string; title: string } | null>(null);
  const [replayTargetId, setReplayTargetId] = useState<string | null>(null);
  const [attendanceTarget, setAttendanceTarget] = useState<{ id: string; title: string } | null>(
    null,
  );

  const replayTarget = sessions?.find((session) => session.id === replayTargetId) ?? null;

  type Session = LiveSessionItem;

  /** Ouvre la salle avec le jeton modérateur. Hors fenêtre (avant T-15 min ou session terminée) : aucun accès. */
  async function openAsModerator(session: Session) {
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    let target = "";
    try {
      target = (await fetchModeratorJoinUrl(session.id)) ?? "";
    } catch (error) {
      tab?.close();
      toast.error(error, "Cette session n’est pas rejoignable (ouverture 15 minutes avant le début, fermeture à la fin).");
      return;
    }
    if (!/^https?:\/\//.test(target)) return tab?.close();
    if (tab) tab.location.href = target;
    else window.location.assign(target);
  }

  function renderLinks(session: Session) {
    if (!session.meetLink && !session.replayUrl)
      return <span className="text-muted-foreground">-</span>;
    return (
      <div className="flex flex-col gap-1 text-xs">
        {session.meetLink && (
          <button
            type="button"
            onClick={() => openAsModerator(session)}
            className="text-brand inline-flex items-center gap-1 hover:underline"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Rejoindre (animateur)
          </button>
        )}
        {session.replayUrl && (
          <a
            href={session.replayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand inline-flex items-center gap-1 hover:underline"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Replay
          </a>
        )}
      </div>
    );
  }

  function renderActions(session: Session) {
    const canCancel = session.status === "SCHEDULED";
    const canReplay = session.status !== "CANCELED";
    if (!canCancel && !canReplay) return null;
    return (
      <RowActions label={`Actions pour ${session.title}`}>
        {canReplay && (
          <DropdownMenuItem
            onSelect={() => setAttendanceTarget({ id: session.id, title: session.title })}
          >
            <UserCheck /> Pointer la présence
          </DropdownMenuItem>
        )}
        {canReplay && (
          <DropdownMenuItem asChild>
            <a href={sessionIcsHref(session.id)} download>
              <CalendarPlus /> Ajouter à l&apos;agenda (.ics)
            </a>
          </DropdownMenuItem>
        )}
        {canReplay && (
          <DropdownMenuItem onSelect={() => setReplayTargetId(session.id)}>
            <Link2 /> {session.replayUrl ? "Modifier le replay" : "Ajouter le replay"}
          </DropdownMenuItem>
        )}
        {canCancel && (
          <DropdownMenuItem
            destructive
            onSelect={() => setCancelTarget({ id: session.id, title: session.title })}
          >
            <Ban /> Annuler la session
          </DropdownMenuItem>
        )}
      </RowActions>
    );
  }

  const columns: DataTableColumn<Session>[] = [
    {
      id: "title",
      header: "Session",
      accessor: (session) => session.title,
      cell: (session) => <span className="font-medium">{session.title}</span>,
      hideable: false,
      mobile: "primary",
    },
    ...(allCourses
      ? [
          {
            id: "course",
            header: "Formation",
            accessor: (session: Session) => session.courseTitle ?? "",
            cell: (session: Session) => (
              <span className="text-muted-foreground">{session.courseTitle ?? "-"}</span>
            ),
          } satisfies DataTableColumn<Session>,
        ]
      : []),
    {
      id: "startAt",
      header: "Début",
      accessor: (session) => session.startAt,
      cell: (session) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDateTime(session.startAt)}
        </span>
      ),
    },
    {
      id: "duration",
      header: "Durée",
      accessor: (session) => session.durationMinutes,
      exportValue: (session) => session.durationMinutes,
      cell: (session) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {session.durationMinutes} min
        </span>
      ),
    },
    {
      id: "status",
      header: "Statut",
      accessor: (session) => LIVE_SESSION_STATUS_LABELS[session.status],
      cell: (session) => (
        <Badge variant={STATUS_VARIANTS[session.status]}>
          {LIVE_SESSION_STATUS_LABELS[session.status]}
        </Badge>
      ),
    },
    {
      id: "links",
      header: "Liens",
      accessor: (session) => [session.meetLink, session.replayUrl].filter(Boolean).join(" "),
      exportValue: (session) =>
        [
          session.meetLink && `Meet : ${session.meetLink}`,
          session.replayUrl && `Replay : ${session.replayUrl}`,
        ]
          .filter(Boolean)
          .join(" | ") || null,
      sortable: false,
      cell: renderLinks,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <DataTable
        data={sessions}
        columns={columns}
        getRowId={(session) => session.id}
        isLoading={isLoading}
        error={isError ? error : undefined}
        onRetry={() => void refetch()}
        title="sessions-live"
        stateKey="live-sessions"
        searchPlaceholder="Rechercher une session…"
        initialSort={{ columnId: "startAt", direction: "desc" }}
        rowActions={(session) => renderActions(session)}
        toolbarActions={
          allCourses ? undefined : (
            <ScheduleLiveSessionDialog
              courseId={courseId}
              onSchedule={(values) => schedule.mutateAsync(values)}
            />
          )
        }
        emptyState={
          <EmptyState
            icon={Radio}
            message={
              allCourses
                ? "Aucune session live planifiée. Choisissez une formation pour en planifier une."
                : "Aucune session live pour cette formation."
            }
          />
        }
      />

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Annuler cette session ?"
        description={`« ${cancelTarget?.title ?? ""} » sera annulée pour tous les inscrits.`}
        confirmLabel="Annuler la session"
        isPending={cancel.isPending}
        onConfirm={() => {
          if (!cancelTarget) return;
          cancel.mutate(cancelTarget.id, { onSettled: () => setCancelTarget(null) });
        }}
      />

      <SessionAttendanceDialog
        liveSessionId={attendanceTarget?.id ?? null}
        title={attendanceTarget?.title ?? ""}
        onClose={() => setAttendanceTarget(null)}
      />

      {replayTarget && (
        <ReplayUrlDialog
          key={replayTarget.id}
          open
          onOpenChange={(open) => !open && setReplayTargetId(null)}
          initialUrl={replayTarget.replayUrl}
          onSave={(values) => setReplay.mutateAsync({ liveSessionId: replayTarget.id, values })}
        />
      )}
    </div>
  );
}

/** Sessions live (ENT-52 à ENT-58): planifier, lister par formation, annuler, déposer le replay. */
export function LiveSessionsPage() {
  const [courseId, setCourseId] = useState("");

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        title="Sessions live"
        description="Planifiez des sessions en visioconférence pour vos formations."
      />

      <GoogleCalendarCard />

      <div className="flex flex-col gap-1.5 sm:max-w-sm">
        <Label htmlFor="live-course">Formation</Label>
        <CourseSelect
          id="live-course"
          value={courseId}
          onChange={setCourseId}
          allLabel="Toutes les formations"
        />
      </div>

      <CourseSessions key={courseId} courseId={courseId} />
    </div>
  );
}
