"use client";

import { Check, ChevronDown, ClipboardCheck, FileText, FileType2, Headphones, Image as ImageIcon, Link2, Lock, PlayCircle, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { moduleIdForPath, moduleProgress, sortedModules } from "../lib/outline";
import type { CourseContent, OutlineLesson, OutlineModule } from "../schemas/player.schema";

import { useAssessmentInfo } from "@/features/assessments/hooks/useAssessments";
import { useCopy } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

interface OutlineNavProps {
  enrollmentId: string;
  content: CourseContent;
  /** Chemin courant, pour marquer l'élément actif. */
  pathname: string;
}

const TYPE_ICONS: Record<string, LucideIcon> = {
  VIDEO: PlayCircle,
  AUDIO: Headphones,
  PDF: FileType2,
  DOCUMENT: FileText,
  TEXT: FileText,
  IMAGE: ImageIcon,
  LINK: Link2,
};

const rowBase =
  "flex min-h-[44px] items-start gap-3 px-4 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary";

const rowState = (active: boolean) => (active ? "bg-primary/10 font-semibold" : "hover:bg-ink/5");

/** Case de complétion (lecture seule : la complétion est calculée par le serveur selon les critères de la leçon). */
function CompletionBox({ completed, label }: { completed: boolean; label: string }) {
  return (
    <span
      className={cn(
        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2",
        completed ? "border-primary bg-primary text-primary-foreground" : "border-subtle/60",
      )}
    >
      {completed && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
      {completed && <span className="sr-only">{label}</span>}
    </span>
  );
}

function LessonRow({ lesson, index, href, active, accessible }: { lesson: OutlineLesson; index: number; href: string; active: boolean; accessible: boolean }) {
  const copy = useCopy();
  const Icon = TYPE_ICONS[lesson.resourceType] ?? FileText;
  const body = (
    <>
      {accessible ? <CompletionBox completed={lesson.completed} label={copy.player.completed} /> : <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <span className="min-w-0 flex-1">
        <span className="block break-words">
          {index}. {lesson.title}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-xs font-normal text-subtle">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.player.lessonTypes[lesson.resourceType] ?? lesson.resourceType}
        </span>
      </span>
    </>
  );
  if (!accessible) {
    return (
      <li>
        <span aria-disabled="true" className={cn(rowBase, "cursor-not-allowed text-subtle/70")}>
          {body}
        </span>
      </li>
    );
  }
  return (
    <li>
      <Link href={href} aria-current={active ? "page" : undefined} className={cn(rowBase, rowState(active))}>
        {body}
      </Link>
    </li>
  );
}

function QuizRow({ enrollmentId, module, href, active }: { enrollmentId: string; module: OutlineModule; href: string; active: boolean }) {
  const copy = useCopy();
  // La fiche n'est demandée que pour les modules accessibles ; une erreur (pas de quiz) masque la ligne.
  const info = useAssessmentInfo(enrollmentId, { kind: "quiz", moduleId: module.id }, module.accessible);
  if (!module.accessible || !info.data) return null;
  return (
    <li>
      <Link href={href} aria-current={active ? "page" : undefined} className={cn(rowBase, "items-center", rowState(active))}>
        <ClipboardCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">{copy.player.quizOfModule}</span>
      </Link>
    </li>
  );
}

function ExamRow({ enrollmentId, href, active }: { enrollmentId: string; href: string; active: boolean }) {
  const copy = useCopy();
  const info = useAssessmentInfo(enrollmentId, { kind: "exam" });
  if (!info.data) return null;
  return (
    <li className="border-b border-line">
      <Link href={href} aria-current={active ? "page" : undefined} className={cn(rowBase, "items-center", rowState(active))}>
        <Trophy className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">{copy.player.finalExam}</span>
      </Link>
    </li>
  );
}

interface SectionProps {
  mod: OutlineModule;
  number: number;
  open: boolean;
  onToggle: () => void;
  enrollmentId: string;
  pathname: string;
}

function Section({ mod, number, open, onToggle, enrollmentId, pathname }: SectionProps) {
  const copy = useCopy();
  const base = `/my-learning/${enrollmentId}/learn`;
  const { done, total } = moduleProgress(mod);
  const panelId = `outline-panel-${mod.id}`;
  const lessons = [...mod.lessons].sort((a, b) => a.order - b.order);
  return (
    <li className="border-b border-line">
      <h3 className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-[56px] w-full items-start gap-3 bg-ink/5 px-4 py-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          <span className="min-w-0 flex-1">
            <span className="block break-words text-sm font-bold">
              {copy.player.moduleLabel(number)} : {mod.title}
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-xs font-normal text-subtle">
              {mod.accessible ? (
                `${done} / ${total}`
              ) : (
                <>
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  {copy.player.lockedModule}
                </>
              )}
            </span>
          </span>
          <ChevronDown className={cn("mt-1 h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none", open && "rotate-180")} aria-hidden="true" />
        </button>
      </h3>
      <div id={panelId} hidden={!open}>
        {!mod.accessible && <p className="px-4 py-2 text-xs text-subtle">{copy.player.lockedExplain}</p>}
        <ul>
          {lessons.map((lesson, i) => {
            const href = `${base}/${lesson.id}`;
            return <LessonRow key={lesson.id} lesson={lesson} index={i + 1} href={href} active={pathname === href} accessible={mod.accessible} />;
          })}
          <QuizRow enrollmentId={enrollmentId} module={mod} href={`${base}/quiz/${mod.id}`} active={pathname === `${base}/quiz/${mod.id}`} />
        </ul>
      </div>
    </li>
  );
}

/** Contenu du cours : sections repliables (celle de la leçon courante ouverte), leçons, quiz et examen. */
export function OutlineNav({ enrollmentId, content, pathname }: OutlineNavProps) {
  const copy = useCopy();
  const base = `/my-learning/${enrollmentId}/learn`;
  const modules = sortedModules(content);
  const currentModule = moduleIdForPath(content, pathname);
  const [open, setOpen] = useState<Set<string>>(() => new Set(currentModule ? [currentModule] : modules.slice(0, 1).map((m) => m.id)));

  // Changer de leçon ouvre sa section sans refermer les autres.
  useEffect(() => {
    if (!currentModule) return;
    setOpen((previous) => (previous.has(currentModule) ? previous : new Set(previous).add(currentModule)));
  }, [currentModule]);

  function toggle(id: string) {
    setOpen((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  return (
    <nav aria-label={copy.playerUi.courseContent}>
      <ol>
        {modules.map((mod, index) => (
          <Section
            key={mod.id}
            mod={mod}
            number={index + 1}
            open={open.has(mod.id)}
            onToggle={() => toggle(mod.id)}
            enrollmentId={enrollmentId}
            pathname={pathname}
          />
        ))}
        <ExamRow enrollmentId={enrollmentId} href={`${base}/exam`} active={pathname === `${base}/exam`} />
      </ol>
    </nav>
  );
}
