"use client";

import { ArrowLeft, ListTree } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCourseContent } from "../hooks/usePlayer";
import { flattenLessons, neighbours } from "../lib/outline";
import { isEditableTarget, shortcutFor } from "../lib/shortcuts";

import { ContentLanguageSwitcher } from "./ContentLanguageSwitcher";
import { OutlineNav } from "./OutlineNav";
import { ProgressRing } from "./ProgressRing";

import { ErrorState } from "@/components/feedback/states";
import { TenantLogo } from "@/components/layout/TenantLogo";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyEnrollments } from "@/features/enrollments/hooks/useEnrollments";
import { isAccessGranting } from "@/features/enrollments/schemas/enrollment.schema";
import { errorDetail } from "@/lib/api-client";
import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

interface PlayerShellProps {
  enrollmentId: string;
  tenantName: string;
  logoUrl: string | null;
  children: React.ReactNode;
}

/** Plein écran : recouvre l'en-tête, le pied de page et la barre basse du site (le lecteur n'en a pas besoin). */
function Frame({ bar, children }: { bar: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-canvas text-ink">
      {bar}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

const barClass = "flex min-h-[56px] shrink-0 items-center gap-2 bg-slate-900 px-2 text-white sm:gap-3 sm:px-4";
const barButton =
  "flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

function BrandLink({ tenantName, logoUrl }: { tenantName: string; logoUrl: string | null }) {
  const copy = useCopy();
  return (
    <Link
      href="/my-learning"
      title={copy.nav.myLearning}
      className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-md pe-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <TenantLogo name={tenantName} logoUrl={logoUrl} />
      <span className="sr-only">{copy.nav.myLearning}</span>
    </Link>
  );
}

function SimpleBar({ tenantName, logoUrl }: { tenantName: string; logoUrl: string | null }) {
  return (
    <header className={barClass}>
      <BrandLink tenantName={tenantName} logoUrl={logoUrl} />
    </header>
  );
}

/** Raccourcis Alt+Maj : leçon précédente / suivante, afficher ou masquer le contenu du cours. */
function useShortcuts(enrollmentId: string, lessons: ReturnType<typeof flattenLessons>, pathname: string, toggle: () => void) {
  const router = useRouter();
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const action = shortcutFor(event);
      if (!action || isEditableTarget(event.target)) return;
      if (action === "toggleOutline") {
        event.preventDefault();
        toggle();
        return;
      }
      const lessonId = /\/learn\/([^/]+)$/.exec(pathname)?.[1];
      if (!lessonId) return;
      const target = neighbours(lessons, lessonId)[action];
      if (!target) return;
      event.preventDefault();
      router.push(`/my-learning/${enrollmentId}/learn/${target.id}`);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enrollmentId, lessons, pathname, router, toggle]);
}

/**
 * Coque du lecteur : barre sombre (marque, titre, progression), zone de contenu à gauche et « Contenu du cours » à droite
 * (colonne sur desktop, empilé sous le lecteur sur mobile). Le sommaire reste monté d'une leçon à l'autre (layout).
 */
export function PlayerShell({ enrollmentId, tenantName, logoUrl, children }: PlayerShellProps) {
  const copy = useCopy();
  const pathname = usePathname();
  const content = useCourseContent(enrollmentId);
  const enrollments = useMyEnrollments();
  const [outlineOpen, setOutlineOpen] = useState(true);
  const enrollment = enrollments.data?.find((e) => e.id === enrollmentId);
  const lessons = content.data ? flattenLessons(content.data) : [];
  useShortcuts(enrollmentId, lessons, pathname, () => setOutlineOpen((open) => !open));

  const simpleBar = <SimpleBar tenantName={tenantName} logoUrl={logoUrl} />;
  if (content.isLoading || enrollments.isLoading) {
    return (
      <Frame bar={simpleBar}>
        <div className="flex flex-1 flex-col gap-4 p-4" role="status" aria-label={copy.common.loading}>
          <Skeleton className="aspect-video w-full max-w-4xl" />
          <Skeleton className="h-24 w-full max-w-4xl" />
        </div>
      </Frame>
    );
  }
  if (enrollment && !isAccessGranting(enrollment.status)) {
    return (
      <Frame bar={simpleBar}>
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
          <ErrorState title={copy.player.noAccess} detail={copy.statusHelp[enrollment.status]} />
          <Link href={`/my-learning/${enrollmentId}`} className="flex min-h-[44px] items-center text-sm font-medium text-primary hover:underline">
            <span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {copy.player.backToCourse}
          </Link>
        </div>
      </Frame>
    );
  }
  if (content.isError || !content.data) {
    return (
      <Frame bar={simpleBar}>
        <div className="mx-auto w-full max-w-2xl p-4">
          <ErrorState title={copy.player.outlineError} detail={errorDetail(content.error)} onRetry={() => void content.refetch()} />
        </div>
      </Frame>
    );
  }

  const done = lessons.filter((lesson) => lesson.completed).length;
  const bar = (
    <header className={barClass}>
      <BrandLink tenantName={tenantName} logoUrl={logoUrl} />
      <span aria-hidden="true" className="hidden h-6 w-px bg-white/25 sm:block" />
      <Link
        href={`/my-learning/${enrollmentId}`}
        aria-label={copy.player.backToCourse}
        className={cn(barButton, "sm:hidden")}
      >
        <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
      </Link>
      <p className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">{enrollment?.courseTitle ?? copy.learning.title}</p>
      <div className="hidden sm:block">
        <ContentLanguageSwitcher enrollmentId={enrollmentId} />
      </div>
      <ProgressRing done={done} total={lessons.length} buttonClass={barButton} />
      <button
        type="button"
        aria-expanded={outlineOpen}
        aria-controls="player-outline"
        title={copy.playerUi.shortcutsHint}
        onClick={() => setOutlineOpen((open) => !open)}
        className={cn(barButton, "border border-white/40")}
      >
        <ListTree className="h-5 w-5" aria-hidden="true" />
        <span className="hidden md:inline">{copy.playerUi.courseContent}</span>
        <span className="sr-only md:hidden">{outlineOpen ? copy.player.closeOutline : copy.player.openOutline}</span>
      </button>
    </header>
  );

  return (
    <Frame bar={bar}>
      <div className="min-h-0 flex-1 overflow-y-auto lg:flex lg:overflow-hidden">
        <div className="min-w-0 lg:flex-1 lg:overflow-y-auto">{children}</div>
        <aside
          id="player-outline"
          aria-label={copy.playerUi.courseContent}
          className={cn(
            "border-t border-line bg-card lg:w-[24rem] lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-s lg:border-t-0 xl:w-[25rem]",
            outlineOpen ? "lg:flex" : "hidden",
          )}
        >
          <p className="border-b border-line px-4 py-3 text-base font-bold">{copy.playerUi.courseContent}</p>
          <OutlineNav enrollmentId={enrollmentId} content={content.data} pathname={pathname} />
        </aside>
      </div>
    </Frame>
  );
}
